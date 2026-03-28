"use client";

import { useState } from "react";
import { Plus, Check } from "lucide-react";

interface Props {
  user: { name: string; email: string; role: string };
}

const ROLE_LABELS: Record<string, string> = {
  WORKER: "Worker",
  SUPERVISOR: "Supervisor",
  SAFETY_MANAGER: "Safety Manager",
  ADMIN: "Admin",
};

export default function SettingsClient({ user }: Props) {
  const [siteCode, setSiteCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinMsg, setJoinMsg] = useState("");
  const [joinError, setJoinError] = useState("");

  async function joinSite(e: React.FormEvent) {
    e.preventDefault();
    setJoining(true);
    setJoinMsg("");
    setJoinError("");
    const res = await fetch("/api/sites/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteCode }),
    });
    const data = await res.json();
    setJoining(false);
    if (res.ok) {
      setJoinMsg(`Joined "${data.siteName}" successfully!`);
      setSiteCode("");
    } else {
      setJoinError(data.error);
    }
  }

  return (
    <div className="space-y-4">
      {/* Profile card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Your profile</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Name</span>
            <span className="font-medium text-gray-900">{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span className="font-medium text-gray-900">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Role</span>
            <span className="font-medium text-gray-900">{ROLE_LABELS[user.role] || user.role}</span>
          </div>
        </div>
      </div>

      {/* Join a site */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-1">Join a site</h2>
        <p className="text-xs text-gray-400 mb-4">Enter a site access code from your supervisor</p>
        <form onSubmit={joinSite} className="flex gap-2">
          <input
            type="text"
            value={siteCode}
            onChange={(e) => setSiteCode(e.target.value.toUpperCase())}
            placeholder="e.g. RBR-01"
            className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-navy"
          />
          <button
            type="submit"
            disabled={!siteCode || joining}
            className="flex items-center gap-1.5 bg-navy text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-dark disabled:opacity-60"
          >
            <Plus size={14} />
            Join
          </button>
        </form>
        {joinMsg && (
          <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
            <Check size={14} />
            {joinMsg}
          </div>
        )}
        {joinError && <p className="mt-2 text-sm text-red-600">{joinError}</p>}
      </div>
    </div>
  );
}
