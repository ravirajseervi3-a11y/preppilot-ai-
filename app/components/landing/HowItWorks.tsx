export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Start an Interview",
      description:
        "Choose a Product Management mock interview and begin answering AI-generated questions.",
    },
    {
      number: "02",
      title: "Answer Naturally",
      description:
        "Write your response just like you would in a real PM interview.",
    },
    {
      number: "03",
      title: "Receive AI Feedback",
      description:
        "Get instant scores, strengths, weaknesses, and actionable improvement tips.",
    },
    {
      number: "04",
      title: "Improve Every Day",
      description:
        "Track your progress and become interview-ready with consistent practice.",
    },
  ];

  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-24">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
          How It Works
        </p>

        <h2 className="mt-3 text-4xl font-bold text-white md:text-5xl">
          Practice. Learn. Get Better.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">
          A simple four-step process to prepare for Product Management interviews with AI.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="rounded-3xl border border-slate-700 bg-slate-900 p-8 transition hover:-translate-y-2 hover:border-blue-500"
          >
            <div className="text-5xl font-extrabold text-blue-500">
              {step.number}
            </div>

            <h3 className="mt-6 text-2xl font-bold text-white">
              {step.title}
            </h3>

            <p className="mt-4 leading-7 text-gray-400">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}