"use client";

import { useEffect, useState } from "react";

export default function ResumeResult() {
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem("resumeAnalysis");

    if (data) {
      setResult(JSON.parse(data));
    }
  }, []);

  if (!result) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-10 text-white">
      <h1 className="text-5xl font-bold mb-10">
        AI Resume Analysis
      </h1>

      <div className="grid gap-6">

        <div className="rounded-xl bg-slate-900 p-6">
          <h2 className="text-2xl font-bold">
            Resume Score
          </h2>

          <p className="mt-3 text-5xl text-green-400">
            {result.resumeScore}/100
          </p>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <h2 className="text-2xl font-bold">
            ATS Score
          </h2>

          <p className="mt-3 text-5xl text-blue-400">
            {result.atsScore}/100
          </p>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <h2 className="text-2xl font-bold mb-4">
            Strengths
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            {result.strengths.map((item: string) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <h2 className="text-2xl font-bold mb-4">
            Missing Skills
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            {result.missingSkills.map((item: string) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <h2 className="text-2xl font-bold mb-4">
            Final Verdict
          </h2>

          <p>{result.finalVerdict}</p>
        </div>

      </div>
    </main>
  );
}