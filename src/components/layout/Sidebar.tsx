"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, PlusCircle, List, BarChart2, Building2, Settings, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/app/report", label: "Report Hazard", icon: PlusCircle, highlight: true },
  { href: "/app/reports", label: "All Reports", icon: List },
  { href: "/app/dashboard", label: "Dashboard", icon: BarChart2, roles: ["SAFETY_MANAGER", "ADMIN"] },
  { href: "/app/sites", label: "Site Management", icon: Building2, roles: ["ADMIN"] },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  role: string;
  onClose?: () => void;
}

export default function Sidebar({ role, onClose }: SidebarProps) {
  const pathname = usePathname();

  const visible = navItems.filter((item) => !item.roles || item.roles.includes(role));

  return (
    <div className="flex flex-col h-full bg-navy text-white">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={22} className="text-white" />
          <span className="font-bold text-lg tracking-tight">SafeReport</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {visible.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                item.highlight && !active
                  ? "bg-white/15 text-white hover:bg-white/20"
                  : active
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon size={18} />
              {item.label}
              {item.highlight && (
                <span className="ml-auto bg-white/20 text-xs px-1.5 py-0.5 rounded-full">New</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-xs text-white/40">SafeReport v1.0</p>
      </div>
    </div>
  );
}
