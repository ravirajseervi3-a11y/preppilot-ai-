"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setUser(session?.user ?? null);
      setLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <nav className="flex items-center justify-between px-6 py-5">
      {/* Logo */}
      <Link href="/">
        <h1 className="cursor-pointer text-2xl font-bold text-white">
          🚀 PrepPilot AI
        </h1>
      </Link>

      {/* Menu */}
      <div className="hidden gap-8 text-gray-300 md:flex">
        <Link href="#features" className="transition hover:text-white">
          Features
        </Link>

        <Link href="#about" className="transition hover:text-white">
          About
        </Link>

        {user && (
          <Link href="/dashboard" className="transition hover:text-white">
            Dashboard
          </Link>
        )}
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-4">
        {loading ? (
          <div className="h-10 w-24 animate-pulse rounded-xl bg-slate-800" />
        ) : user ? (
          <>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-700 px-5 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              Dashboard
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              href="/signup"
              className="rounded-xl border border-slate-700 px-5 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              Sign Up
            </Link>

            <Link
              href="/login"
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Login
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}