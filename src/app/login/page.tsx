"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/app/report");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-navy rounded-2xl mb-4">
            <ShieldCheck className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SafeReport</h1>
          <p className="text-gray-500 text-sm mt-1">Construction Safety Reporting</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white rounded-lg py-3 font-medium text-sm hover:bg-navy-dark transition-colors disabled:opacity-60 mt-2"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          New to a site?{" "}
          <a href="/register" className="text-navy font-medium hover:underline">
            Register here
          </a>
        </p>

        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Demo accounts</p>
          <div className="space-y-1 text-xs text-gray-600">
            <div className="flex justify-between"><span>admin@safereport.app</span><span className="text-gray-400">Admin</span></div>
            <div className="flex justify-between"><span>safety@safereport.app</span><span className="text-gray-400">Safety Manager</span></div>
            <div className="flex justify-between"><span>supervisor@safereport.app</span><span className="text-gray-400">Supervisor</span></div>
            <div className="flex justify-between"><span>worker@safereport.app</span><span className="text-gray-400">Worker</span></div>
            <div className="flex justify-between mt-2 pt-2 border-t border-gray-100"><span>Password (all)</span><span className="font-mono text-gray-700">safereport2026</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
