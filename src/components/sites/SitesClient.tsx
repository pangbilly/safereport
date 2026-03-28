"use client";

import { useState } from "react";
import { Building2, Plus, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Site {
  id: string;
  name: string;
  code: string;
  address: string | null;
  client: string | null;
  contractor: string | null;
  status: string;
  zones: string;
  _count: { members: number; hazardReports: number };
}

export default function SitesClient({ initialSites }: { initialSites: Site[] }) {
  const [sites, setSites] = useState(initialSites);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", address: "", client: "", contractor: "", zones: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  }

  async function createSite(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
    } else {
      setSites([{ ...data, _count: { members: 0, hazardReports: 0 } }, ...sites]);
      setShowForm(false);
      setForm({ name: "", code: "", address: "", client: "", contractor: "", zones: "" });
    }
  }

  return (
    <div className="space-y-4">
      <button
        onClick={() => setShowForm(!showForm)}
        className="flex items-center gap-2 bg-navy text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-dark"
      >
        <Plus size={16} />
        New site
      </button>

      {showForm && (
        <form onSubmit={createSite} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h3 className="font-semibold text-gray-900">Create new site</h3>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Site name *</label>
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Riverside Bridge Project" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Site code * (unique)</label>
              <input required value={form.code} onChange={(e) => update("code", e.target.value.toUpperCase())} placeholder="RBR-01" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Client</label>
              <input value={form.client} onChange={(e) => update("client", e.target.value)} placeholder="Network Utilities Ltd" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Contractor</label>
              <input value={form.contractor} onChange={(e) => update("contractor", e.target.value)} placeholder="Meridian Civil Engineering" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:border-navy" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
              <input value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Site address" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:border-navy" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Zones (comma-separated)</label>
              <input value={form.zones} onChange={(e) => update("zones", e.target.value)} placeholder="Zone A, Zone B, Zone C, Compound" className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:border-navy" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving} className="bg-navy text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-navy-dark disabled:opacity-60">
              {saving ? "Creating…" : "Create site"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200">
              Cancel
            </button>
          </div>
        </form>
      )}

      {sites.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Building2 size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No sites yet. Create your first site above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sites.map((site) => {
            const zones = JSON.parse(site.zones) as string[];
            return (
              <div key={site.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{site.name}</h3>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", site.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
                        {site.status}
                      </span>
                    </div>
                    {site.client && <p className="text-xs text-gray-500 mt-0.5">{site.client} · {site.contractor}</p>}
                    {zones.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {zones.map((z) => <span key={z} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{z}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <button
                      onClick={() => copyCode(site.code)}
                      className="flex items-center gap-1.5 font-mono text-sm font-bold text-navy bg-navy/5 px-3 py-1.5 rounded-lg hover:bg-navy/10 transition-colors"
                    >
                      {copied === site.code ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                      {site.code}
                    </button>
                    <div className="flex gap-3 mt-2 text-xs text-gray-400 justify-end">
                      <span>{site._count.members} members</span>
                      <span>{site._count.hazardReports} reports</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
