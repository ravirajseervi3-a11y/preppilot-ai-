export default function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-10 py-5">

      {/* Logo */}

      <h1 className="text-2xl font-bold text-white">
        🚀 PrepPilot AI
      </h1>

      {/* Menu */}

      <div className="hidden gap-8 text-gray-300 md:flex">

        <a href="#">Features</a>

        <a href="#">About</a>

        <a href="#">Dashboard</a>

      </div>

      {/* Button */}

      <button className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">

        Get Started

      </button>

    </nav>
  );
}