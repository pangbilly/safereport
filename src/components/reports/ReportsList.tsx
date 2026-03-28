"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Filter } from "lucide-react";
import { cn, timeAgo, SEVERITY_CONFIG, TYPE_CONFIG, STATUS_CONFIG, CATEGORY_CONFIG } from "@/lib/utils";
import ReportDetailModal from "./ReportDetailModal";

interface Site {
  id: string;
  name: string;
  code: string;
}

interface Report {
  id: string;
  type: string;
  category: string;
  severity: string;
  title: string;
  zone: string | null;
  status: string;
  anonymous: boolean;
  createdAt: string;
  site: { name: string; code: string };
  reportedBy: { name: string } | null;
}

interface Props {
  sites: Site[];
  role: string;
}

export default function ReportsList({ sites, role }: Props) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSite, setFilterSite] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterType) params.set("type", filterType);
    if (filterSeverity) params.set("severity", filterSeverity);
    if (filterStatus) params.set("status", filterStatus);
    if (filterSite) params.set("siteId", filterSite);
    const res = await fetch(`/api/reports?${params}`);
    if (res.ok) setReports(await res.json());
    setLoading(false);
  }, [search, filterType, filterSeverity, filterStatus, filterSite]);

  useEffect(() => { load(); }, [load]);

  const canManage = ["SUPERVISOR", "SAFETY_MANAGER", "ADMIN"].includes(role);

  return (
    <>
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search reports…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:border-navy"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={filterSite} onChange={(e) => setFilterSite(e.target.value)} className="flex-1 min-w-[120px] text-sm rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:border-navy">
            <option value="">All sites</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="flex-1 min-w-[120px] text-sm rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:border-navy">
            <option value="">All types</option>
            <option value="near_miss">Near Miss</option>
            <option value="hazard">Hazard</option>
            <option value="unsafe_act">Unsafe Act</option>
            <option value="unsafe_condition">Unsafe Condition</option>
          </select>
          <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)} className="flex-1 min-w-[100px] text-sm rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:border-navy">
            <option value="">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="flex-1 min-w-[120px] text-sm rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:border-navy">
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="under_review">Under Review</option>
            <option value="action_required">Action Required</option>
            <option value="action_taken">Action Taken</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Loading…</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Filter size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No reports found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => {
            const sev = SEVERITY_CONFIG[r.severity as keyof typeof SEVERITY_CONFIG];
            const typ = TYPE_CONFIG[r.type as keyof typeof TYPE_CONFIG];
            const stat = STATUS_CONFIG[r.status as keyof typeof STATUS_CONFIG];
            const cat = CATEGORY_CONFIG[r.category as keyof typeof CATEGORY_CONFIG];
            return (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className="w-full text-left bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5", sev?.dot)} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", typ?.color)}>
                          {typ?.label || r.type}
                        </span>
                        {cat && <span className="text-xs text-gray-400">{cat.icon} {cat.label}</span>}
                      </div>
                      <p className="text-sm font-medium text-gray-900 mt-1 truncate">{r.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        {r.zone && <span>📍 {r.zone}</span>}
                        <span>{timeAgo(r.createdAt)}</span>
                        {!r.anonymous && r.reportedBy && <span>{r.reportedBy.name}</span>}
                        {r.anonymous && <span className="italic">Anonymous</span>}
                      </div>
                    </div>
                  </div>
                  <span className={cn("flex-shrink-0 text-xs font-medium px-2 py-1 rounded-full", stat?.color)}>
                    {stat?.label || r.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedId && (
        <ReportDetailModal
          id={selectedId}
          canManage={canManage}
          onClose={() => setSelectedId(null)}
          onUpdated={load}
        />
      )}
    </>
  );
}
