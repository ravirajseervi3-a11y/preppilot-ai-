"use client";

import { useState } from "react";

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    setFile(e.target.files[0]);
  }

  async function handleSaveResume() {
    if (!file) {
      alert("Please upload your resume first.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      localStorage.setItem(
        "resumeAnalysis",
        JSON.stringify(data)
      );

      window.location.href = "/resume-result";
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }

    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-10">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-700 bg-slate-900 p-10 shadow-2xl">

        <div className="mb-4 inline-flex rounded-full border border-blue-500 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300">
          📄 Resume Upload
        </div>

        <h1 className="text-5xl font-bold text-white">
          Upload Your Resume
        </h1>

        <p className="mt-4 text-lg text-gray-400">
          Upload your resume and let our AI analyze it for Product Management internships.
        </p>

        <div className="mt-10 rounded-2xl border-2 border-dashed border-slate-600 p-10 text-center">

          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="mx-auto block w-full max-w-sm text-white file:mr-4 file:rounded-xl file:border-0 file:bg-blue-600 file:px-5 file:py-3 file:font-semibold file:text-white hover:file:bg-blue-700"
          />

          {file && (
            <div className="mt-6 rounded-xl bg-slate-800 p-5 text-left">
              <p className="text-lg font-semibold text-green-400">
                ✅ {file.name}
              </p>

              <p className="mt-2 text-sm text-gray-400">
                Size: {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

        </div>

        <button
          onClick={handleSaveResume}
          disabled={loading}
          className="mt-8 w-full rounded-xl bg-blue-600 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Analyzing Resume..." : "Analyze Resume 🚀"}
        </button>

      </div>
    </main>
  );
}