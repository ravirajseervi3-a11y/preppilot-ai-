import FeatureCard from "./FeatureCard";

export default function Features() {
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-3">
      <FeatureCard
        icon="🤖"
        title="AI Mock Interview"
        description="Practice realistic Product Management interviews with AI."
      />

      <FeatureCard
        icon="📊"
        title="Instant Feedback"
        description="Receive scores, strengths, weaknesses, and improvement tips."
      />

      <FeatureCard
        icon="📈"
        title="Progress Tracking"
        description="Track your interview performance and improve over time."
      />
    </section>
  );
}