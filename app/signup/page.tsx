"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSignup() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Account created successfully!");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 p-10 border border-slate-700">

        <h1 className="text-4xl font-bold text-white">
          Create Account
        </h1>

        <p className="text-gray-400 mt-3">
          Start your AI PM interview journey.
        </p>

        <input
          className="mt-8 w-full rounded-xl bg-slate-800 p-4 text-white"
          type="email"
          placeholder="Email"
          onChange={(e)=>setEmail(e.target.value)}
        />

        <input
          className="mt-4 w-full rounded-xl bg-slate-800 p-4 text-white"
          type="password"
          placeholder="Password"
          onChange={(e)=>setPassword(e.target.value)}
        />

        <button
          onClick={handleSignup}
          className="mt-8 w-full rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700"
        >
          Sign Up
        </button>

      </div>
    </main>
  );
}