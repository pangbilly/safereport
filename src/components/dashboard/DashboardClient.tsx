"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, Clock, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import TrendChart from "./TrendChart";
import CategoryChart from "./CategoryChart";
import SeverityDonut from "./SeverityDonut";

interface Site {
  id: string;
  name: string;
  code: string;
  zones: string[];
}

interface Stats {
  total: number;
  open: number;
  avgDaysToClose: number;
  thisWeek: number;
  lastWeek: number;
  byCategory: { name: string; count: number }[];
  bySeverity: { name: string; count: number }[];
  byZone: { zone: string; count: number }[];
  byStatus: { name: string; count: number }[];
  weeklyTrend: { week: string; total: number; critical: number; high: number; medium: number; low: number }[];
}

export default function DashboardClient({ sites }: { sites: Site[] }) {
  const [siteId, setSiteId] = useState(sites[0]?.id || "");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const site = sites.find((s) => s.id === siteId);

  useEffect(() => {
    setLoading(true);
    const params = siteId ? `?siteId=${siteId}` : "";
    fetch(`/api/reports/stats${params}`)
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); });
  }, [siteId]);

  const weekTrend = stats ? (stats.thisWeek > stats.lastWeek ? "up" : stats.thisWeek < stats.lastWeek ? "down" : "same") : "same";

  // Zone intensity map
  const zoneMax = stats ? Math.max(...(stats.byZone.map((z) => z.count)), 1) : 1;
  const zoneCountMap = Object.fromEntries((stats?.byZone || []).map((z) => [z.zone, z.count]));
  const zones = site?.zones || [];

  return (
    <div className="space-y-6">
      {/* Site selector */}
      {sites.length > 1 && (
        <select
          value={siteId}
          onChange={(e) => setSiteId(e.target.value)}
          className="text-sm rounded-lg border border-gray-200 bg-white px-4 py-2.5 focus:outline-none focus:border-navy"
        >
          {sites.map((s) => (
            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
          ))}
        </select>
      )}

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Loading dashboard…</div>
      ) : !stats ? null : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={<AlertTriangle size={20} />} iconBg="bg-blue-50 text-blue-600" label="Total Reports" value={stats.total} />
            <KpiCard
              icon={<AlertTriangle size={20} />}
              iconBg={stats.open > 0 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}
              label="Open"
              value={stats.open}
              valueClass={stats.open > 0 ? "text-red-600" : "text-green-600"}
            />
            <KpiCard icon={<Clock size={20} />} iconBg="bg-amber-50 text-amber-600" label="Avg Days to Close" value={stats.avgDaysToClose || "—"} />
            <KpiCard
              icon={weekTrend === "up" ? <TrendingUp size={20} /> : weekTrend === "down" ? <TrendingDown size={20} /> : <CheckCircle size={20} />}
              iconBg="bg-purple-50 text-purple-600"
              label="This Week"
              value={stats.thisWeek}
              sub={stats.lastWeek > 0 ? `vs ${stats.lastWeek} last week` : undefined}
            />
          </div>

          {/* Zone Heatmap */}
          {zones.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Zone Heatmap — Open Reports</h2>
              <div className={cn(
                "grid gap-3",
                zones.length <= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              )}>
                {zones.map((z) => {
                  const count = zoneCountMap[z] || 0;
                  const intensity = zoneMax > 0 ? count / zoneMax : 0;
                  const bg = intensity === 0
                    ? "bg-gray-50 border-gray-200"
                    : intensity < 0.33
                    ? "bg-yellow-50 border-yellow-200"
                    : intensity < 0.67
                    ? "bg-orange-100 border-orange-300"
                    : "bg-red-100 border-red-400";
                  return (
                    <div key={z} className={cn("rounded-xl border-2 p-4 text-center", bg)}>
                      <div className={cn("text-2xl font-bold", intensity > 0.67 ? "text-red-700" : intensity > 0.33 ? "text-orange-700" : intensity > 0 ? "text-yellow-700" : "text-gray-400")}>
                        {count}
                      </div>
                      <div className="text-xs font-medium text-gray-600 mt-1 truncate">{z}</div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-3 mt-4 text-xs text-gray-400">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-100 border border-gray-200 inline-block" /> None</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300 inline-block" /> Low</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-100 border border-orange-300 inline-block" /> Medium</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-100 border border-red-400 inline-block" /> High</span>
              </div>
            </div>
          )}

          {/* Charts row */}
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Weekly Trend (last 12 weeks)</h2>
              <TrendChart data={stats.weeklyTrend} />
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Severity Split</h2>
              <SeverityDonut data={stats.bySeverity} />
            </div>
          </div>

          {/* Category breakdown */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">By Category</h2>
            <CategoryChart data={stats.byCategory} />
          </div>
        </>
      )}
    </div>
  );
}

function KpiCard({ icon, iconBg, label, value, sub, valueClass }: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: number | string;
  sub?: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className={cn("inline-flex items-center justify-center w-9 h-9 rounded-lg mb-3", iconBg)}>
        {icon}
      </div>
      <div className={cn("text-2xl font-bold text-gray-900", valueClass)}>{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}
