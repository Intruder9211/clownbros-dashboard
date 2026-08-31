"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  Layers,
  Briefcase,
  Cpu,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SidebarProps {
  user?: {
    name: string;
    email: string;
    role: string;
  } | null;
  unreadInquiriesCount?: number;
  activeJobsCount?: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  user,
  unreadInquiriesCount = 0,
  activeJobsCount = 0,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navigation = [
    {
      name: "Overview",
      href: "/",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: "Client Inquiries",
      href: "/inquiries",
      icon: MessageSquareText,
      badge: unreadInquiriesCount > 0 ? `${unreadInquiriesCount} new` : null,
      badgeVariant: "gold" as const,
    },
    {
      name: "Services & Stack",
      href: "/services",
      icon: Layers,
      badge: null,
    },
    {
      name: "Careers & Pipeline",
      href: "/jobs",
      icon: Briefcase,
      badge: activeJobsCount > 0 ? `${activeJobsCount} live` : null,
      badgeVariant: "default" as const,
    },
    {
      name: "Ecosystem & Nodes",
      href: "/ecosystem",
      icon: Cpu,
      badge: null,
    },
    {
      name: "Agency Settings",
      href: "/settings",
      icon: Settings,
      badge: null,
    },
  ];

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Session closed safely.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      <aside
        className={cn(
          "w-64 h-screen shrink-0 border-r border-[#E6DED2] bg-[#FAF8F4] flex flex-col justify-between select-none fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-5 border-b border-[#E6DED2] flex items-center justify-between bg-[#FAF8F4]">
            <Link
              href="/"
              onClick={() => onClose?.()}
              className="flex items-center gap-3 group"
            >
              {/* 2-Ring Monogram Logo */}
              <div className="w-9 h-9 rounded-xl bg-[#1E1D1A] border border-[#DCC7A1]/40 flex items-center justify-center p-1.5 shadow-sm group-hover:scale-105 transition-transform duration-200 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className="w-full h-full">
                  <circle cx="25" cy="32" r="15" stroke="#DCC7A1" strokeWidth="6" />
                  <circle cx="39" cy="32" r="15" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.8" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-semibold tracking-tight text-[#1A1816] text-sm">
                    CLOWNBROS
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-[#D49B34]/15 text-[#9B7020] border border-[#D49B34]/30 font-semibold">
                    HQ
                  </span>
                </div>
                <span className="text-[10px] text-[#777065] tracking-wider uppercase font-mono block">
                  Studio Admin v2.6
                </span>
              </div>
            </Link>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#777065] hover:text-[#1A1816] hover:bg-[#F3EEE5] lg:hidden transition-colors"
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
          </div>

          {/* Navigation links */}
          <div className="px-3 py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-[#777065] font-semibold">
              Core Modules
            </div>
            {navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => onClose?.()}
                  className={cn(
                    "group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 border",
                    isActive
                      ? "bg-[#26231F] text-[#FFFFFF] border-[#26231F] shadow-sm"
                      : "bg-transparent text-[#2A2621] border-transparent hover:bg-[#EAE2D5] hover:text-[#000000] hover:border-[#D4C9B8]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        isActive ? "text-[#DCC7A1]" : "text-[#5C564E] group-hover:text-[#000000]"
                      )}
                    />
                    <span className={cn(isActive ? "text-[#FFFFFF]" : "text-[#2A2621] group-hover:text-[#000000]")}>
                      {item.name}
                    </span>
                  </div>

                  {item.badge ? (
                    <span
                      className={cn(
                        "text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold uppercase",
                        isActive
                          ? "bg-[#DCC7A1]/25 text-[#DCC7A1] border-[#DCC7A1]/50"
                          : item.badgeVariant === "gold"
                          ? "bg-[#D49B34]/15 text-[#9B7020] border-[#D49B34]/40 group-hover:bg-[#D49B34]/25 group-hover:text-[#6E4B07]"
                          : "bg-[#F3EEE5] text-[#2A2621] border-[#D4C9B8] group-hover:bg-[#FFFFFF]"
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight className="w-3.5 h-3.5 text-[#DCC7A1] opacity-90" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>

        {/* User Footer / Controls */}
        <div className="p-3 border-t border-[#E6DED2] space-y-2 bg-[#F3EEE5]/60">
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E6DED2] shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#26231F] border border-[#DCC7A1]/40 flex items-center justify-center font-mono text-xs text-[#DCC7A1] font-bold shrink-0">
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1A1816] truncate">
                  {user?.name || "Superadmin"}
                </p>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#D49B34]" />
                  <span className="text-[10px] font-mono uppercase text-[#9B7020] font-bold tracking-wider">
                    {user?.role || "SUPERADMIN"}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Terminate Session"
              className="p-1.5 text-[#777065] hover:text-rose-500 hover:bg-[#F3EEE5] rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
