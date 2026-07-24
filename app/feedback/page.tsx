"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Feedback {
  score: number;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswer: string;
}

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    const savedFeedback = localStorage.getItem("feedback");

    if (savedFeedback) {
      try {
        const parsed = JSON.parse(savedFeedback);
        setFeedback(parsed);
      } catch (error) {
        console.error(error);
      }
    }
  }, []);

  if (!feedback) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center">
        <h1 className="text-3xl text-white font-bold">
          Loading Feedback...
        </h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-5xl font-bold text-white">
          🤖 AI Interview Feedback
        </h1>

        <p className="mt-3 text-gray-400">
          Personalized analysis of your interview answer.
        </p>

        {/* Score */}

        <div className="mt-10 rounded-3xl bg-blue-600 p-10 text-center shadow-xl">

          <h2 className="text-2xl font-semibold text-white">
            Overall Score
          </h2>

          <p className="mt-4 text-7xl font-bold text-white">
            {feedback.score}/10
          </p>

        </div>

        {/* Cards */}

        <div className="mt-10 grid gap-6 md:grid-cols-2">

          <div className="rounded-3xl bg-slate-900 p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-green-400">
              💪 Strengths
            </h2>

            <ul className="mt-6 space-y-3">
              {feedback.strengths.map((item, index) => (
                <li key={index} className="text-white">
                  ✅ {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-slate-900 p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-red-400">
              ⚠ Weaknesses
            </h2>

            <ul className="mt-6 space-y-3">
              {feedback.weaknesses.map((item, index) => (
                <li key={index} className="text-white">
                  ❌ {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-slate-900 p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-yellow-400">
              💡 Improvement Tips
            </h2>

            <ul className="mt-6 space-y-3">
              {feedback.improvements.map((item, index) => (
                <li key={index} className="text-white">
                  ⭐ {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-slate-900 p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-blue-400">
              🏆 Ideal Answer
            </h2>

            <p className="mt-6 whitespace-pre-wrap leading-8 text-white">
              {feedback.idealAnswer}
            </p>
          </div>

        </div>

        <div className="mt-10 flex gap-5">

          <Link
            href="/interview"
            className="rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white hover:bg-blue-700"
          >
            Take Another Interview
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-slate-600 px-8 py-4 font-semibold text-white hover:bg-slate-800"
          >
            Back to Home
          </Link>

        </div>

      </div>
    </main>
  );
}