"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { pmQuestions } from "@/lib/questions/pmQuestions";

export default function InterviewPage() {
  const router = useRouter();

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const [question] = useState(
    () => pmQuestions[Math.floor(Math.random() * pmQuestions.length)]
  );

  async function handleSubmit() {
    if (!answer.trim()) {
      alert("Please enter your answer.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          answer,
        }),
      });

      if (!res.ok) {
        throw new Error("API Error");
      }

      const data = await res.json();

      // ✅ Object ko string me convert karke save karo
      localStorage.setItem(
        "feedback",
        JSON.stringify(data.feedback)
      );

      router.push("/feedback");
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }
if (loading) {
  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-6">
      <div className="text-center">

        <h1 className="text-5xl font-bold text-white">
          🤖 PrepPilot AI
        </h1>

        <p className="mt-6 text-xl text-gray-300">
          Analyzing your interview answer...
        </p>

        <div className="mt-10 h-3 w-80 overflow-hidden rounded-full bg-slate-700">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-500"></div>
        </div>

        <p className="mt-8 text-gray-400">
          This usually takes 2–5 seconds.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          ☕ Preparing personalized AI feedback...
        </p>

      </div>
    </main>
  );
}
  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-4xl rounded-3xl border border-slate-700 bg-slate-900 p-10 shadow-2xl">

        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400">
            <span>Mock Interview</span>
            <span>PrepPilot AI</span>
          </div>

          <div className="mt-3 h-3 rounded-full bg-slate-700">
            <div className="h-3 w-1/5 rounded-full bg-blue-600"></div>
          </div>
        </div>

        <h1 className="text-4xl font-bold text-white">
          🎤 AI Product Manager Interview
        </h1>

        <p className="mt-3 text-gray-400">
          Answer the following Product Management interview question.
        </p>

        <div className="mt-10 rounded-2xl border border-slate-700 bg-slate-800 p-8">
          <h2 className="mb-4 text-lg font-semibold text-blue-400">
            Interview Question
          </h2>

          <p className="text-2xl text-white">
            {question}
          </p>
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer here..."
          className="mt-8 h-56 w-full rounded-2xl border border-slate-700 bg-slate-800 p-6 text-white outline-none focus:border-blue-500"
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-8 w-full rounded-xl bg-blue-600 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:bg-gray-600"
        >
          {loading ? "Analyzing..." : "Submit Answer"}
        </button>

      </div>
    </main>
  );
}