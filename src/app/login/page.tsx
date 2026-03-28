"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Zap } from "lucide-react";

const DEMO_ACCOUNTS = [
  { email: "safety@safereport.app", label: "Safety Manager", description: "Full dashboard & reports" },
  { email: "admin@safereport.app", label: "Admin", description: "All access" },
  { email: "supervisor@safereport.app", label: "Supervisor", description: "Site oversight" },
  { email: "worker@safereport.app", label: "Worker", description: "Report hazards" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/app/report");
    }
  }

  async function handleDemo(demoEmail: string) {
    setDemoLoading(demoEmail);
    setError("");
    const res = await signIn("credentials", {
      email: demoEmail,
      password: "safereport2026",
      redirect: false,
    });
    setDemoLoading(null);
    if (res?.error) {
      setError("Demo login failed — please try again");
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

        {/* Demo banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Zap size={12} /> Try the demo — one click
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                onClick={() => handleDemo(account.email)}
                disabled={demoLoading !== null}
                className="w-full flex items-center justify-between bg-white border border-amber-200 rounded-lg px-3 py-2.5 text-sm hover:bg-amber-50 hover:border-amber-300 transition-colors disabled:opacity-60 text-left"
              >
                <div>
                  <span className="font-medium text-gray-800">{account.label}</span>
                  <span className="text-gray-400 text-xs ml-2">{account.description}</span>
                </div>
                {demoLoading === account.email ? (
                  <span className="text-xs text-amber-600">Signing in…</span>
                ) : (
                  <span className="text-xs text-amber-600 font-medium">Enter →</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex items-center my-4">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="px-3 text-xs text-gray-400">or sign in with your account</span>
          <div className="flex-grow border-t border-gray-200"></div>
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
      </div>
    </div>
  );
}
