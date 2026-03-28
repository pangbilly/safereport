import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(date: Date | string): string {
  const now = new Date();
  const d = new Date(date);
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const SEVERITY_CONFIG = {
  critical: { label: "Critical", color: "bg-red-600 text-white", dot: "bg-red-600", border: "border-red-600" },
  high: { label: "High", color: "bg-orange-500 text-white", dot: "bg-orange-500", border: "border-orange-500" },
  medium: { label: "Medium", color: "bg-amber-400 text-white", dot: "bg-amber-400", border: "border-amber-400" },
  low: { label: "Low", color: "bg-green-500 text-white", dot: "bg-green-500", border: "border-green-500" },
} as const;

export const TYPE_CONFIG = {
  near_miss: { label: "Near Miss", color: "bg-yellow-100 text-yellow-800" },
  hazard: { label: "Hazard", color: "bg-orange-100 text-orange-800" },
  unsafe_act: { label: "Unsafe Act", color: "bg-red-100 text-red-800" },
  unsafe_condition: { label: "Unsafe Condition", color: "bg-blue-100 text-blue-800" },
} as const;

export const STATUS_CONFIG = {
  open: { label: "Open", color: "bg-red-100 text-red-700" },
  under_review: { label: "Under Review", color: "bg-blue-100 text-blue-700" },
  action_required: { label: "Action Required", color: "bg-orange-100 text-orange-700" },
  action_taken: { label: "Action Taken", color: "bg-purple-100 text-purple-700" },
  closed: { label: "Closed", color: "bg-green-100 text-green-700" },
} as const;

export const CATEGORY_CONFIG = {
  falls: { label: "Falls", icon: "↓" },
  electrical: { label: "Electrical", icon: "⚡" },
  manual_handling: { label: "Manual Handling", icon: "💪" },
  struck_by: { label: "Struck By", icon: "🎯" },
  caught_between: { label: "Caught Between", icon: "⚙️" },
  housekeeping: { label: "Housekeeping", icon: "🧹" },
  ppe: { label: "PPE", icon: "🦺" },
  fire: { label: "Fire", icon: "🔥" },
  chemical: { label: "Chemical", icon: "🧪" },
  other: { label: "Other", icon: "⚠️" },
} as const;
