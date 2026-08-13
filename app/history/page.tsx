"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface Interview {
  id: string;
  question: string;
  answer: string;
  score: number | null;
  communication: number | null;
  product_thinking: number | null;
  prioritization: number | null;
  metrics: number | null;
  created_at: string;
}

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please login to view your history.");
        setLoading(false);
        return;
      }

      const { data, error: supabaseError } =
        await supabase
          .from("interviews")
          .select(
            `
            id,
            question,
            answer,
            score,
            communication,
            product_thinking,
            prioritization,
            metrics,
            created_at
          `
          )
          .eq("user_id", user.id)
          .order("created_at", {
            ascending: false,
          });

      if (supabaseError) {
        console.error(
          "HISTORY ERROR:",
          supabaseError
        );

        setError(supabaseError.message);
        setLoading(false);
        return;
      }

      setInterviews(data || []);
    } catch (err) {
      console.error(err);

      setError(
        "Something went wrong loading your history."
      );
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">

      <header className="border-b border-slate-800">
        <div className="mx-auto max-w-4xl px-6 py-6">

          <h1 className="text-2xl font-bold text-white">
            PrepPilot AI
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Interview History
          </p>

        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">

        {loading && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">

            <p className="text-slate-400">
              Loading interview history...
            </p>

          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">

            <p className="font-semibold text-red-400">
              Could not load history
            </p>

            <p className="mt-2 text-sm text-red-300">
              {error}
            </p>

          </div>
        )}

        {!loading &&
          !error &&
          interviews.length === 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">

              <div className="text-4xl">
                📭
              </div>

              <h2 className="mt-4 text-xl font-semibold text-white">
                No interviews yet
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Complete a mock interview and your
                results will appear here.
              </p>

            </div>
          )}

        {!loading &&
          !error &&
          interviews.length > 0 && (
            <div>

              <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <p className="text-sm text-slate-400">
                  Total interview questions answered
                </p>

                <p className="mt-2 text-4xl font-bold text-white">
                  {interviews.length}
                </p>

              </div>

              <div className="space-y-5">

                {interviews.map((interview) => {

                  const date =
                    new Date(
                      interview.created_at
                    ).toLocaleDateString(
                      undefined,
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      }
                    );

                  return (
                    <div
                      key={interview.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                    >

                      <div className="flex items-start justify-between gap-4">

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-400">
                            Interview Question
                          </p>

                          <h2 className="mt-2 font-semibold leading-6 text-white">
                            {interview.question}
                          </h2>

                          <p className="mt-2 text-xs text-slate-500">
                            {date}
                          </p>
                        </div>

                        <div className="shrink-0 rounded-full bg-indigo-500/10 px-4 py-2">

                          <span className="text-sm font-bold text-indigo-400">
                            {interview.score ?? 0}/100
                          </span>

                        </div>

                      </div>

                      <div className="mt-6">

                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Your Answer
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {interview.answer}
                        </p>

                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

                        <Score
                          title="Communication"
                          value={
                            interview.communication
                          }
                        />

                        <Score
                          title="Product Thinking"
                          value={
                            interview.product_thinking
                          }
                        />

                        <Score
                          title="Prioritization"
                          value={
                            interview.prioritization
                          }
                        />

                        <Score
                          title="Metrics"
                          value={
                            interview.metrics
                          }
                        />

                      </div>

                    </div>
                  );
                })}

              </div>

            </div>
          )}

      </main>
    </div>
  );
}

function Score({
  title,
  value,
}: {
  title: string;
  value: number | null;
}) {
  return (
    <div className="rounded-xl bg-slate-950 p-4">

      <p className="text-xs text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-lg font-bold text-white">
        {value ?? 0}/100
      </p>

    </div>
  );
}