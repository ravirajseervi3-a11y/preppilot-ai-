"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function DashboardPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUserEmail(user.email ?? "");

      const { data, error } = await supabase
        .from("interviews")
        .select(
          "id, question, answer, score, communication, product_thinking, prioritization, metrics, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Dashboard error:", error);
        return;
      }

      setInterviews(data ?? []);
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  const totalInterviews = interviews.length;

  const averageScore =
    totalInterviews > 0
      ? Math.round(
          (interviews.reduce(
            (sum, interview) => sum + (interview.score ?? 0),
            0
          ) /
            totalInterviews) *
            10
        ) / 10
      : 0;

  const bestScore =
    totalInterviews > 0
      ? Math.max(...interviews.map((interview) => interview.score ?? 0))
      : 0;

  const averageCommunication =
    totalInterviews > 0
      ? Math.round(
          interviews.reduce(
            (sum, interview) => sum + (interview.communication ?? 0),
            0
          ) / totalInterviews
        )
      : 0;

  const averageProductThinking =
    totalInterviews > 0
      ? Math.round(
          interviews.reduce(
            (sum, interview) => sum + (interview.product_thinking ?? 0),
            0
          ) / totalInterviews
        )
      : 0;

  const recentInterviews = interviews.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#070b14] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold">
              P
            </div>

            <div>
              <p className="font-bold tracking-tight">
                PrepPilot AI
              </p>

              <p className="text-[11px] text-slate-500">
                PM Interview Coach
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="hidden rounded-lg px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white sm:block"
            >
              History
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* HERO */}
        <section className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-indigo-400">
              Welcome back 👋
            </p>

            <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Your PM progress
            </h1>

            <p className="mt-3 max-w-xl text-slate-400">
              Practice consistently, identify your weak areas, and become
              sharper at product interviews.
            </p>

            {userEmail && (
              <p className="mt-3 text-xs text-slate-600">
                {userEmail}
              </p>
            )}
          </div>

          <Link
            href="/mock-interview"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            Start New Interview
            <span className="ml-2">→</span>
          </Link>
        </section>

        {/* STATS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Interviews Completed"
            value={totalInterviews.toString()}
            icon="🎯"
          />

          <StatCard
            label="Average Score"
            value={`${averageScore}/100`}
            icon="📊"
          />

          <StatCard
            label="Best Score"
            value={`${bestScore}/100`}
            icon="🏆"
          />

          <StatCard
            label="Product Thinking"
            value={`${averageProductThinking}/100`}
            icon="🧠"
          />
        </section>

        {/* EMPTY STATE */}
        {!loading && totalInterviews === 0 && (
          <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-950/50 to-slate-900 p-8">
            <div className="max-w-2xl">
              <span className="text-4xl">🚀</span>

              <h2 className="mt-5 text-2xl font-bold">
                Your PM journey starts here.
              </h2>

              <p className="mt-3 leading-7 text-slate-400">
                Complete your first mock interview and PrepPilot will start
                tracking your performance across important PM skills.
              </p>

              <Link
                href="/mock-interview"
                className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                Take First Interview
              </Link>
            </div>
          </section>
        )}

        {/* PERFORMANCE */}
        {!loading && totalInterviews > 0 && (
          <>
            <section className="mt-8 grid gap-6 lg:grid-cols-3">
              {/* SCORE CARD */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-white">
                      Performance Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Your average performance across interviews
                    </p>
                  </div>

                  <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                    Overall
                  </span>
                </div>

                <div className="mt-8 flex items-end gap-4">
                  <p className="text-6xl font-bold tracking-tight text-white">
                    {averageScore}
                  </p>

                  <p className="mb-2 text-slate-500">
                    /100
                  </p>
                </div>

                <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{
                      width: `${Math.min(averageScore, 100)}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-xs text-slate-500">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>

              {/* QUICK ACTION */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
                <p className="text-sm font-medium text-indigo-400">
                  Keep practicing
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  One more interview?
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  The fastest way to improve is to practice, review your
                  feedback, and repeat.
                </p>

                <Link
                  href="/mock-interview"
                  className="mt-6 block rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold hover:bg-indigo-500"
                >
                  Start Mock Interview
                </Link>

                <Link
                  href="/history"
                  className="mt-3 block rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-medium text-slate-300 hover:bg-white/5"
                >
                  View Full History
                </Link>
              </div>
            </section>

            {/* SKILLS */}
            <section className="mt-8">
              <div className="mb-4">
                <h2 className="text-xl font-bold">
                  PM Skill Breakdown
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Based on your completed interviews
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SkillCard
                  title="Communication"
                  value={averageCommunication}
                />

                <SkillCard
                  title="Product Thinking"
                  value={averageProductThinking}
                />

                <SkillCard
                  title="Prioritization"
                  value={getAverage(interviews, "prioritization")}
                />

                <SkillCard
                  title="Metrics"
                  value={getAverage(interviews, "metrics")}
                />
              </div>
            </section>

            {/* RECENT INTERVIEWS */}
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Recent Interviews
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Your latest interview attempts
                  </p>
                </div>

                <Link
                  href="/history"
                  className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-3">
                {recentInterviews.map((interview, index) => (
                  <div
                    key={interview.id}
                    className="group rounded-2xl border border-white/10 bg-slate-900/60 p-5 transition hover:border-indigo-500/30 hover:bg-slate-900"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-400">
                        {index + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium leading-6 text-white">
                          {interview.question}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                          {interview.answer}
                        </p>

                        <p className="mt-3 text-xs text-slate-600">
                          {new Date(
                            interview.created_at
                          ).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-2xl font-bold text-white">
                          {interview.score ?? 0}
                        </p>

                        <p className="text-xs text-slate-600">
                          /100
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* LOADING */}
        {loading && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-500" />

            <p className="mt-4 text-sm text-slate-500">
              Loading your dashboard...
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 transition hover:border-indigo-500/20">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {label}
        </p>

        <span className="text-lg">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>
    </div>
  );
}

function SkillCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {title}
        </p>

        <p className="font-semibold text-white">
          {value}
        </p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-500"
          style={{
            width: `${Math.min(value, 100)}%`,
          }}
        />
      </div>
    </div>
  );
}

function getAverage(
  interviews: Interview[],
  key:
    | "communication"
    | "product_thinking"
    | "prioritization"
    | "metrics"
) {
  if (interviews.length === 0) return 0;

  const total = interviews.reduce(
    (sum, interview) => sum + (interview[key] ?? 0),
    0
  );

  return Math.round(total / interviews.length);
}