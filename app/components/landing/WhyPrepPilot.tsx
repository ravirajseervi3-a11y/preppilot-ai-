export default function WhyPrepPilot() {
  const features = [
    {
      icon: "🤖",
      title: "AI Powered",
      description:
        "Receive intelligent interview feedback powered by a large language model.",
    },
    {
      icon: "⚡",
      title: "Instant Feedback",
      description:
        "Get your score, strengths, weaknesses, and improvement tips within seconds.",
    },
    {
      icon: "🎯",
      title: "PM Focused",
      description:
        "Questions are specifically designed for aspiring Product Managers.",
    },
    {
      icon: "📈",
      title: "Track Progress",
      description:
        "Practice regularly and continuously improve your interview performance.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
          Why PrepPilot
        </p>

        <h2 className="mt-4 text-4xl font-bold text-white md:text-5xl">
          Built for PM Interview Practice
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">
          A focused mock interview experience for Product Management candidates.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-2">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-3xl border border-slate-700 bg-slate-900 p-8 transition hover:border-blue-500 hover:shadow-xl"
          >
            <div className="text-5xl">{feature.icon}</div>

            <h3 className="mt-6 text-2xl font-bold text-white">
              {feature.title}
            </h3>

            <p className="mt-4 leading-7 text-gray-400">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}