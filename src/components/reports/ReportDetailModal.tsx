"use client";

import { useEffect, useState } from "react";
import { X, ChevronRight } from "lucide-react";
import { cn, formatDate, SEVERITY_CONFIG, TYPE_CONFIG, STATUS_CONFIG, CATEGORY_CONFIG } from "@/lib/utils";

interface ActionLog {
  id: string;
  fromStatus: string;
  toStatus: string;
  note: string | null;
  createdAt: string;
  user: { name: string };
}

interface Report {
  id: string;
  type: string;
  category: string;
  severity: string;
  title: string;
  description: string | null;
  zone: string | null;
  locationDetail: string | null;
  status: string;
  anonymous: boolean;
  actionTaken: string | null;
  createdAt: string;
  photoData: string | null;
  voiceNoteData: string | null;
  site: { name: string; code: string };
  reportedBy: { name: string; email: string } | null;
  reviewedBy: { name: string } | null;
  actionLogs: ActionLog[];
}

interface Props {
  id: string;
  canManage: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const STATUS_ORDER = ["open", "under_review", "action_required", "action_taken", "closed"];

export default function ReportDetailModal({ id, canManage, onClose, onUpdated }: Props) {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");
  const [actionText, setActionText] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/reports/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setReport(d);
        setNewStatus(d.status);
        setActionText(d.actionTaken || "");
        setLoading(false);
      });
  }, [id]);

  async function save() {
    if (!report) return;
    setSaving(true);
    await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, actionTaken: actionText, note }),
    });
    setSaving(false);
    onUpdated();
    onClose();
  }

  const sev = report ? SEVERITY_CONFIG[report.severity as keyof typeof SEVERITY_CONFIG] : null;
  const typ = report ? TYPE_CONFIG[report.type as keyof typeof TYPE_CONFIG] : null;
  const stat = report ? STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] : null;
  const cat = report ? CATEGORY_CONFIG[report.category as keyof typeof CATEGORY_CONFIG] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-gray-200 shadow-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Report Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="px-6 py-16 text-center text-gray-400 text-sm">Loading…</div>
        ) : !report ? (
          <div className="px-6 py-16 text-center text-red-500 text-sm">Failed to load</div>
        ) : (
          <div className="px-6 py-5 space-y-5">
            {/* Header badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("text-xs font-semibold px-3 py-1 rounded-full", sev?.color)}>{sev?.label}</span>
              <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", typ?.color)}>{typ?.label}</span>
              {cat && <span className="text-xs text-gray-500">{cat.icon} {cat.label}</span>}
              <span className={cn("ml-auto text-xs font-medium px-2.5 py-1 rounded-full", stat?.color)}>{stat?.label}</span>
            </div>

            {/* Title */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{report.title}</h3>
              {report.description && <p className="text-sm text-gray-600 mt-1">{report.description}</p>}
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Site</p>
                <p className="text-gray-700">{report.site.name}</p>
              </div>
              {report.zone && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Zone</p>
                  <p className="text-gray-700">{report.zone}{report.locationDetail && ` — ${report.locationDetail}`}</p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Reported</p>
                <p className="text-gray-700">{formatDate(report.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Reported by</p>
                <p className="text-gray-700">{report.anonymous ? <span className="italic text-gray-400">Anonymous</span> : report.reportedBy?.name || "—"}</p>
              </div>
            </div>

            {/* Photo */}
            {report.photoData && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Photo</p>
                <img src={report.photoData} alt="Hazard photo" className="rounded-xl max-h-64 object-cover w-full" />
              </div>
            )}

            {/* Voice note */}
            {report.voiceNoteData && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Voice note</p>
                <audio controls src={report.voiceNoteData} className="w-full" />
              </div>
            )}

            {/* Action taken */}
            {report.actionTaken && (
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">Action taken</p>
                <p className="text-sm text-green-800">{report.actionTaken}</p>
              </div>
            )}

            {/* Status timeline */}
            {report.actionLogs.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">History</p>
                <div className="space-y-2">
                  {report.actionLogs.map((log) => {
                    const from = STATUS_CONFIG[log.fromStatus as keyof typeof STATUS_CONFIG];
                    const to = STATUS_CONFIG[log.toStatus as keyof typeof STATUS_CONFIG];
                    return (
                      <div key={log.id} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className={cn("px-1.5 py-0.5 rounded text-xs", from?.color)}>{from?.label}</span>
                        <ChevronRight size={12} />
                        <span className={cn("px-1.5 py-0.5 rounded text-xs", to?.color)}>{to?.label}</span>
                        <span className="text-gray-400">by {log.user.name}</span>
                        {log.note && <span className="italic">"{log.note}"</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Manage panel */}
            {canManage && (
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <p className="text-sm font-semibold text-gray-700">Update status</p>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:border-navy"
                >
                  {STATUS_ORDER.map((s) => {
                    const cfg = STATUS_CONFIG[s as keyof typeof STATUS_CONFIG];
                    return <option key={s} value={s}>{cfg?.label || s}</option>;
                  })}
                </select>
                <textarea
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                  placeholder="Describe the corrective action taken…"
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy resize-none"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Note for this status change (optional)"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:border-navy"
                />
                <button
                  onClick={save}
                  disabled={saving}
                  className="w-full bg-navy text-white rounded-lg py-2.5 text-sm font-medium hover:bg-navy-dark disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
