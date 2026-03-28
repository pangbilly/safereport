"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Camera, Mic, MicOff, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Site {
  id: string;
  name: string;
  code: string;
  zones: string[];
}

interface Props {
  sites: Site[];
}

const TYPES = [
  { value: "near_miss", label: "Near Miss", desc: "Almost happened", bg: "bg-yellow-50 border-yellow-300", active: "bg-yellow-100 border-yellow-500" },
  { value: "hazard", label: "Hazard", desc: "Danger exists", bg: "bg-orange-50 border-orange-300", active: "bg-orange-100 border-orange-500" },
  { value: "unsafe_act", label: "Unsafe Act", desc: "Someone did something unsafe", bg: "bg-red-50 border-red-300", active: "bg-red-100 border-red-500" },
  { value: "unsafe_condition", label: "Unsafe Condition", desc: "Something is in bad state", bg: "bg-blue-50 border-blue-300", active: "bg-blue-100 border-blue-500" },
];

const CATEGORIES = [
  { value: "falls", label: "Falls", icon: "⬇️" },
  { value: "electrical", label: "Electrical", icon: "⚡" },
  { value: "manual_handling", label: "Manual Handling", icon: "💪" },
  { value: "struck_by", label: "Struck By", icon: "🎯" },
  { value: "caught_between", label: "Caught Between", icon: "⚙️" },
  { value: "housekeeping", label: "Housekeeping", icon: "🧹" },
  { value: "ppe", label: "PPE", icon: "🦺" },
  { value: "fire", label: "Fire", icon: "🔥" },
  { value: "chemical", label: "Chemical", icon: "🧪" },
  { value: "other", label: "Other", icon: "⚠️" },
];

const SEVERITIES = [
  { value: "low", label: "Low", color: "bg-green-100 border-green-400 text-green-800", active: "bg-green-500 border-green-500 text-white" },
  { value: "medium", label: "Medium", color: "bg-amber-100 border-amber-400 text-amber-800", active: "bg-amber-400 border-amber-400 text-white" },
  { value: "high", label: "High", color: "bg-orange-100 border-orange-400 text-orange-800", active: "bg-orange-500 border-orange-500 text-white" },
  { value: "critical", label: "Critical", color: "bg-red-100 border-red-400 text-red-800", active: "bg-red-600 border-red-600 text-white" },
];

export default function ReportForm({ sites }: Props) {
  const router = useRouter();
  const [siteId, setSiteId] = useState(sites[0]?.id || "");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("");
  const [zone, setZone] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const recordingTimer = useRef<NodeJS.Timeout | null>(null);

  const site = sites.find((s) => s.id === siteId);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunks.current = [];
      mr.ondataavailable = (e) => audioChunks.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onload = () => setVoiceNote(reader.result as string);
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
        if (recordingTimer.current) clearInterval(recordingTimer.current);
      };
      mr.start();
      mediaRecorder.current = mr;
      setRecording(true);
      setVoiceDuration(0);
      recordingTimer.current = setInterval(() => setVoiceDuration((d) => d + 1), 1000);
    } catch {
      setError("Microphone access denied");
    }
  }

  function stopRecording() {
    mediaRecorder.current?.stop();
    setRecording(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type || !severity || !title) {
      setError("Please fill in type, severity and title");
      return;
    }
    if (!siteId) {
      setError("No site selected");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId, type, category, severity, title, description,
        zone, locationDetail, anonymous,
        photoData: photo,
        voiceNoteData: voiceNote,
      }),
    });

    setLoading(false);
    if (res.ok) {
      setSubmitted(true);
    } else {
      const d = await res.json();
      setError(d.error || "Submission failed");
    }
  }

  function resetForm() {
    setType(""); setCategory(""); setSeverity(""); setZone("");
    setLocationDetail(""); setTitle(""); setDescription("");
    setAnonymous(false); setPhoto(null); setVoiceNote(null);
    setVoiceDuration(0); setSubmitted(false);
  }

  if (submitted) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle className="text-green-600" size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Report submitted</h2>
        <p className="text-gray-500 text-sm mb-8">Thank you — your report helps keep everyone safe.</p>
        <div className="flex gap-3 justify-center">
          <button onClick={resetForm} className="bg-navy text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-dark">
            Report another
          </button>
          <button onClick={() => router.push("/app/reports")} className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200">
            View reports
          </button>
        </div>
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p>You are not a member of any site.</p>
        <p className="text-sm mt-2">Contact your supervisor to get a site access code.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
      )}

      {/* Site selector */}
      {sites.length > 1 && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Site</label>
          <select
            value={siteId}
            onChange={(e) => { setSiteId(e.target.value); setZone(""); }}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy"
          >
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>
      )}

      {/* Type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">What happened? <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={cn(
                "flex flex-col p-3 rounded-xl border-2 text-left transition-all",
                type === t.value ? t.active : t.bg
              )}
            >
              <span className="font-semibold text-sm text-gray-900">{t.label}</span>
              <span className="text-xs text-gray-500 mt-0.5">{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(category === c.value ? "" : c.value)}
              className={cn(
                "flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all",
                category === c.value
                  ? "border-navy bg-navy text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
              )}
            >
              <span>{c.icon}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Severity */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">How serious? <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-4 gap-2">
          {SEVERITIES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setSeverity(s.value)}
              className={cn(
                "py-3 rounded-xl border-2 text-sm font-bold transition-all",
                severity === s.value ? s.active : s.color
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zone */}
      {site && site.zones.length > 0 && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Where?</label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy mb-2"
          >
            <option value="">Select a zone…</option>
            {site.zones.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
          <input
            type="text"
            value={locationDetail}
            onChange={(e) => setLocationDetail(e.target.value)}
            placeholder="Specific location (optional)"
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy"
          />
        </div>
      )}

      {/* Title + Description */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">What happened? <span className="text-red-500">*</span></label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Brief summary (e.g. Unsecured ladder near Zone B entrance)"
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy mb-2"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="More details (optional)…"
          rows={3}
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:border-navy resize-none"
        />
      </div>

      {/* Evidence */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Evidence (optional)</label>
        <div className="flex gap-2">
          {/* Photo */}
          <label className="flex-1 flex items-center justify-center gap-2 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-gray-400 text-sm text-gray-500 relative">
            {photo ? (
              <>
                <img src={photo} alt="preview" className="h-12 w-12 object-cover rounded-lg" />
                <span className="text-green-600 font-medium">Photo added</span>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setPhoto(null); }}
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <>
                <Camera size={18} />
                <span>Add photo</span>
              </>
            )}
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={handlePhoto} />
          </label>

          {/* Voice */}
          <button
            type="button"
            onClick={recording ? stopRecording : voiceNote ? () => setVoiceNote(null) : startRecording}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 rounded-xl p-4 text-sm border-2 font-medium transition-all",
              recording
                ? "bg-red-50 border-red-400 text-red-600 animate-pulse"
                : voiceNote
                ? "bg-green-50 border-green-400 text-green-600"
                : "bg-gray-50 border-dashed border-gray-300 text-gray-500 hover:border-gray-400"
            )}
          >
            {recording ? (
              <><MicOff size={18} /><span>Stop ({voiceDuration}s)</span></>
            ) : voiceNote ? (
              <><Mic size={18} /><span>Voice added ✓</span></>
            ) : (
              <><Mic size={18} /><span>Voice note</span></>
            )}
          </button>
        </div>
      </div>

      {/* Anonymous toggle */}
      <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
        <div>
          <p className="text-sm font-medium text-gray-700">Report anonymously</p>
          <p className="text-xs text-gray-400">Your name won&apos;t be attached to this report</p>
        </div>
        <button
          type="button"
          onClick={() => setAnonymous(!anonymous)}
          className={cn(
            "relative w-11 h-6 rounded-full transition-colors",
            anonymous ? "bg-navy" : "bg-gray-200"
          )}
        >
          <span className={cn(
            "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform",
            anonymous ? "translate-x-6" : "translate-x-1"
          )} />
        </button>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-600 text-white rounded-xl py-4 font-bold text-base hover:bg-green-700 transition-colors disabled:opacity-60"
      >
        {loading ? "Submitting…" : "Submit Report"}
      </button>
    </form>
  );
}
