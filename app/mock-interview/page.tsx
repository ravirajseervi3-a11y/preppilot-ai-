"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Answer {
  question: string;
  answer: string;
}

interface Feedback {
  question: string;
  answer: string;
  score: number;
  communication: number;
  product_thinking: number;
  prioritization: number;
  metrics: number;
  strengths: string[];
  improvements: string[];
}

const QUESTIONS = [
  "How would you improve Instagram for college students?",
  "How would you measure the success of a food delivery app?",
  "Design a product that helps students find internships.",
  "Users are abandoning an e-commerce checkout. How would you investigate the problem?",
  "How would you prioritize features for a new product with limited engineering resources?",
];

const PENDING_RESULTS_KEY = "preppilot_pending_results";

type Stage = "setup" | "interview" | "submitting" | "results";

export default function MockInterviewPage() {
  const router = useRouter();

  const [stage, setStage] = useState<Stage>("setup");
  const [currentIndex, setCurrentIndex] = useState(0);

  const [answers, setAnswers] = useState<Answer[]>(
    QUESTIONS.map((question) => ({
      question,
      answer: "",
    }))
  );

  const [results, setResults] = useState<Feedback[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const currentAnswer = answers[currentIndex]?.answer || "";
  const isLastQuestion = currentIndex === QUESTIONS.length - 1;

  const progress =
    ((currentIndex + 1) / QUESTIONS.length) * 100;

  useEffect(() => {
    async function checkPendingResults() {
      const pending = localStorage.getItem(PENDING_RESULTS_KEY);

      if (!pending) return;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      try {
        const parsedResults: Feedback[] = JSON.parse(pending);

        if (!Array.isArray(parsedResults) || parsedResults.length === 0) {
          localStorage.removeItem(PENDING_RESULTS_KEY);
          return;
        }

        await saveResultsToSupabase(parsedResults, user.id);

        localStorage.removeItem(PENDING_RESULTS_KEY);

        setResults(parsedResults);
        setStage("results");
        setSaveMessage("Your previous interview has been saved successfully.");
      } catch (error) {
        console.error("Pending save error:", error);
      }
    }

    checkPendingResults();
  }, []);

  function startInterview() {
    setErrorMessage("");
    setSaveMessage("");
    setStage("interview");
  }

  function updateAnswer(value: string) {
    setAnswers((previous) => {
      const updated = [...previous];

      updated[currentIndex] = {
        ...updated[currentIndex],
        answer: value,
      };

      return updated;
    });

    setErrorMessage("");
  }

  async function handleNext() {
    if (!currentAnswer.trim()) {
      setErrorMessage("Please write an answer before continuing.");
      return;
    }

    if (isLastQuestion) {
      await finishInterview();
      return;
    }

    setCurrentIndex((previous) => previous + 1);
  }

  function handlePrevious() {
    setErrorMessage("");

    setCurrentIndex((previous) =>
      Math.max(previous - 1, 0)
    );
  }

  async function finishInterview() {
    setStage("submitting");
    setErrorMessage("");
    setSaveMessage("");

    try {
      /*
       * STEP 1
       * Make sure every question has an answer.
       */

      for (const item of answers) {
        if (!item.answer.trim()) {
          throw new Error(
            `Please answer every question before finishing the interview.`
          );
        }
      }

      /*
       * STEP 2
       * Ask AI to evaluate every answer.
       */

      const evaluatedResults: Feedback[] = [];

      for (const item of answers) {
        const response = await fetch("/api/evaluate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: item.question,
            answer: item.answer,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || "AI evaluation failed."
          );
        }

        const feedback: Feedback = {
          question: item.question,
          answer: item.answer,
          score: Number(data.score) || 0,
          communication: Number(data.communication) || 0,
          product_thinking:
            Number(data.product_thinking) || 0,
          prioritization:
            Number(data.prioritization) || 0,
          metrics: Number(data.metrics) || 0,
          strengths: Array.isArray(data.strengths)
            ? data.strengths
            : [],
          improvements: Array.isArray(data.improvements)
            ? data.improvements
            : [],
        };

        evaluatedResults.push(feedback);
      }

      /*
       * STEP 3
       * Show the results immediately.
       */

      setResults(evaluatedResults);

      /*
       * STEP 4
       * Check if user is logged in.
       */

      const {
        data: { user },
      } = await supabase.auth.getUser();

      /*
       * LOGGED IN
       * Save directly to Supabase.
       */

      if (user) {
        try {
          await saveResultsToSupabase(
            evaluatedResults,
            user.id
          );

          setSaveMessage(
            "Interview completed and saved to your history."
          );
        } catch (saveError) {
          console.error("Save error:", saveError);

          /*
           * If saving fails, don't destroy the results.
           * Store them temporarily.
           */

          localStorage.setItem(
            PENDING_RESULTS_KEY,
            JSON.stringify(evaluatedResults)
          );

          setSaveMessage(
            "Interview completed. We couldn't save it right now, so your results are stored temporarily."
          );
        }
      }

      /*
       * NOT LOGGED IN
       * Save results temporarily.
       */

      else {
        localStorage.setItem(
          PENDING_RESULTS_KEY,
          JSON.stringify(evaluatedResults)
        );

        setSaveMessage(
          "Interview completed. Login or sign up to save this interview to your history."
        );
      }

      setStage("results");
    } catch (error) {
      console.error("INTERVIEW ERROR:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      setErrorMessage(message);
      setStage("interview");
    }
  }

  async function saveResultsToSupabase(
    feedbackResults: Feedback[],
    userId: string
  ) {
    setIsSaving(true);

    try {
      const rows = feedbackResults.map((result) => ({
        user_id: userId,
        question: result.question,
        answer: result.answer,
        score: result.score,
        communication: result.communication,
        product_thinking: result.product_thinking,
        prioritization: result.prioritization,
        metrics: result.metrics,
      }));

      const { error } = await supabase
        .from("interviews")
        .insert(rows);

      if (error) {
        throw new Error(error.message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  const averageScore =
    results.length > 0
      ? Math.round(
          results.reduce(
            (total, item) => total + item.score,
            0
          ) / results.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">

      {/* HEADER */}

      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">

          <div>
            <h1 className="text-xl font-bold text-white">
              PrepPilot AI
            </h1>

            <p className="text-sm text-slate-400">
              AI Product Management Interview Coach
            </p>
          </div>

          {stage === "interview" && (
            <div className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">
              Question {currentIndex + 1} / {QUESTIONS.length}
            </div>
          )}

        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-4xl px-6 py-10">

        {/* SETUP */}

        {stage === "setup" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

            <div className="mb-6">
              <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400">
                AI MOCK INTERVIEW
              </span>
            </div>

            <h2 className="text-3xl font-bold text-white">
              Ready for your PM interview?
            </h2>

            <p className="mt-3 text-slate-400">
              Answer 5 Product Management questions and
              get AI-powered feedback on your performance.
            </p>

            <div className="mt-8 space-y-4">

              <div className="flex justify-between border-b border-slate-800 pb-4">
                <span className="text-slate-400">
                  Interview type
                </span>

                <span className="font-medium text-white">
                  Product Management
                </span>
              </div>

              <div className="flex justify-between border-b border-slate-800 pb-4">
                <span className="text-slate-400">
                  Difficulty
                </span>

                <span className="font-medium text-white">
                  Medium
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">
                  Questions
                </span>

                <span className="font-medium text-white">
                  5
                </span>
              </div>

            </div>

            <button
              onClick={startInterview}
              className="mt-8 w-full rounded-xl bg-indigo-600 px-5 py-4 font-semibold text-white transition hover:bg-indigo-500"
            >
              Start Interview 🚀
            </button>

          </div>
        )}

        {/* INTERVIEW */}

        {stage === "interview" && (
          <div>

            <div className="mb-8">

              <div className="mb-2 flex justify-between text-xs text-slate-500">
                <span>Progress</span>

                <span>
                  {Math.round(progress)}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                  }}
                />

              </div>

            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Question {currentIndex + 1}
              </p>

              <h2 className="mt-3 text-2xl font-semibold leading-relaxed text-white">
                {QUESTIONS[currentIndex]}
              </h2>

              <textarea
                value={currentAnswer}
                onChange={(event) =>
                  updateAnswer(event.target.value)
                }
                placeholder="Type your answer like you are speaking to a real PM interviewer..."
                rows={12}
                className="mt-8 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 p-5 text-sm leading-7 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />

              <div className="mt-3 flex justify-between text-xs text-slate-500">

                <span>
                  {currentAnswer.length} characters
                </span>

                <span>
                  Structure your answer clearly.
                </span>

              </div>

              {errorMessage && (
                <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4">

                  <p className="text-sm text-red-400">
                    {errorMessage}
                  </p>

                </div>
              )}

              <div className="mt-8 flex justify-between gap-4">

                <button
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>

                <button
                  onClick={handleNext}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  {isLastQuestion
                    ? "Finish Interview 🚀"
                    : "Next Question →"}
                </button>

              </div>

            </div>

          </div>
        )}

        {/* SUBMITTING */}

        {stage === "submitting" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center">

            <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-indigo-500" />

            <h2 className="text-2xl font-bold text-white">
              Analyzing your interview...
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              AI is evaluating your answers.
            </p>

            <p className="mt-2 text-xs text-slate-600">
              Please don't close this page.
            </p>

          </div>
        )}

        {/* RESULTS */}

        {stage === "results" && (
          <div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">

              <div className="text-5xl">
                🎉
              </div>

              <h2 className="mt-4 text-3xl font-bold text-white">
                Interview Completed!
              </h2>

              <p className="mt-3 text-slate-400">
                Your AI feedback is ready.
              </p>

              {saveMessage && (
                <div className="mx-auto mt-5 max-w-xl rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
                  <p className="text-sm text-indigo-300">
                    {saveMessage}
                  </p>
                </div>
              )}

              <div className="mt-8 grid grid-cols-2 gap-4">

                <div className="rounded-xl bg-slate-950 p-5">

                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Questions
                  </p>

                  <p className="mt-2 text-3xl font-bold text-white">
                    {results.length}
                  </p>

                </div>

                <div className="rounded-xl bg-slate-950 p-5">

                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Average Score
                  </p>

                  <p className="mt-2 text-3xl font-bold text-indigo-400">
                    {averageScore}/100
                  </p>

                </div>

              </div>

              {/* LOGIN CTA FOR GUESTS */}

              {!saveMessage.includes("saved") && (
                <div className="mt-6">

                  <button
                    onClick={() => router.push("/login")}
                    className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Login to Save Results 🔐
                  </button>

                  <p className="mt-2 text-xs text-slate-500">
                    Your results are temporarily stored on this device.
                  </p>

                </div>
              )}

              {isSaving && (
                <p className="mt-4 text-xs text-slate-500">
                  Saving your results...
                </p>
              )}

            </div>

            {/* INDIVIDUAL RESULTS */}

            <div className="mt-8 space-y-5">

              {results.map((result, index) => (
                <div
                  key={`${result.question}-${index}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-400">
                        Question {index + 1}
                      </p>

                      <h3 className="mt-2 font-semibold leading-6 text-white">
                        {result.question}
                      </h3>

                    </div>

                    <span className="shrink-0 rounded-full bg-indigo-500/10 px-4 py-2 text-sm font-bold text-indigo-400">
                      {result.score}/100
                    </span>

                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

                    <ScoreCard
                      title="Communication"
                      value={result.communication}
                    />

                    <ScoreCard
                      title="Product Thinking"
                      value={result.product_thinking}
                    />

                    <ScoreCard
                      title="Prioritization"
                      value={result.prioritization}
                    />

                    <ScoreCard
                      title="Metrics"
                      value={result.metrics}
                    />

                  </div>

                  {result.strengths.length > 0 && (
                    <div className="mt-6">

                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
                        Strengths
                      </p>

                      <ul className="mt-2 space-y-2">

                        {result.strengths.map(
                          (strength, index) => (
                            <li
                              key={index}
                              className="text-sm text-slate-300"
                            >
                              ✓ {strength}
                            </li>
                          )
                        )}

                      </ul>

                    </div>
                  )}

                  {result.improvements.length > 0 && (
                    <div className="mt-5">

                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                        Improve
                      </p>

                      <ul className="mt-2 space-y-2">

                        {result.improvements.map(
                          (improvement, index) => (
                            <li
                              key={index}
                              className="text-sm text-slate-300"
                            >
                              → {improvement}
                            </li>
                          )
                        )}

                      </ul>

                    </div>
                  )}

                </div>
              ))}

            </div>

          </div>
        )}

      </main>

    </div>
  );
}

function ScoreCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

      <p className="text-xs text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-lg font-bold text-white">
        {value}/100
      </p>

    </div>
  );
}