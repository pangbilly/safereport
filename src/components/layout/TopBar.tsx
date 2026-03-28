"use client";

import { signOut, useSession } from "next-auth/react";
import { Menu, LogOut, User } from "lucide-react";
import { useState } from "react";

interface TopBarProps {
  onMenuClick: () => void;
  title?: string;
}

export default function TopBar({ onMenuClick, title }: TopBarProps) {
  const { data: session } = useSession();
  const [showMenu, setShowMenu] = useState(false);
  const role = (session?.user as { role?: string })?.role || "";

  const roleLabel: Record<string, string> = {
    WORKER: "Worker",
    SUPERVISOR: "Supervisor",
    SAFETY_MANAGER: "Safety Manager",
    ADMIN: "Admin",
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3 sticky top-0 z-30">
      <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-900">
        <Menu size={20} />
      </button>

      {title && <h1 className="text-sm font-semibold text-gray-900 hidden sm:block">{title}</h1>}

      <div className="ml-auto flex items-center gap-3 relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900"
        >
          <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-medium text-gray-900 leading-none">{session?.user?.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">{roleLabel[role] || role}</div>
          </div>
        </button>

        {showMenu && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
            <div className="absolute right-0 top-10 z-40 bg-white border border-gray-200 rounded-xl shadow-lg w-48 py-1">
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-xs font-medium text-gray-900 truncate">{session?.user?.email}</p>
                <p className="text-xs text-gray-400">{roleLabel[role] || role}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
