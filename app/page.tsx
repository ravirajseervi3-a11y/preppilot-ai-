import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Trusted from "./components/landing/Trusted";
import Features from "./components/landing/Features";
import Footer from "./components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black">

      <Navbar />

      <Hero />

      <Trusted />

      <Features />

      <Footer />

    </main>
  );
}