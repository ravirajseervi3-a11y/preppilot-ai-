import Link from "next/link";

export default function Hero() {
  return (
    <section className="flex flex-col items-center justify-center px-6 py-24 text-center">

      {/* Badge */}
      <div className="mb-6 rounded-full border border-blue-500 bg-blue-500/10 px-5 py-2 text-sm font-medium text-blue-400">
        ✨ AI Powered Product Manager Coach
      </div>

      {/* Heading */}
      <h1 className="max-w-5xl text-5xl font-extrabold leading-tight text-white md:text-7xl">
        Ace Your Product Management Interviews with AI
      </h1>

      {/* Description */}
      <p className="mt-6 max-w-2xl text-lg text-gray-400">
        Practice real Product Management interviews, receive AI-powered
        feedback in seconds, identify your weaknesses, and improve with every
        mock interview.
      </p>

      {/* Buttons */}
      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

        <Link href="/interview">
          <button className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition hover:scale-105 hover:bg-blue-700">
            🚀 Start Free Mock Interview
          </button>
        </Link>

        <Link href="/resume">
          <button className="rounded-xl border border-slate-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-slate-800">
            📄 Upload Resume
          </button>
        </Link>

      </div>

      {/* Trust */}
      <p className="mt-8 text-gray-500">
        ⭐⭐⭐⭐⭐ Trusted by 500+ aspiring Product Managers
      </p>

    </section>
  );
}