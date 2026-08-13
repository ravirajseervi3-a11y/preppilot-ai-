import FeatureCard from "./FeatureCard";

export default function Features() {
  return (
   
    <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-3">

      <FeatureCard
        icon="🎯"
        title="PM-Focused Interview Questions"
        description="Practice real Product Management interview questions used by top companies."
      />

      <FeatureCard
        icon="🤖"
        title="AI-Powered Personalized Feedback"
        description="Receive detailed feedback on strengths, weaknesses, communication, and product thinking."
      />

      <FeatureCard
        icon="🚀"
        title="Improve Every Interview"
        description="Identify gaps, refine your answers, and become interview-ready with every practice session."
      />

    </section>
  );
}