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
      badgeVariant: "orange" as const,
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
          className="fixed inset-0 bg-[#171817]/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      <aside
        className={cn(
          "w-64 h-screen shrink-0 border-r border-[#171817]/[0.13] bg-[#F2EFE7] flex flex-col justify-between select-none fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-5 border-b border-[#171817]/[0.13] flex items-center justify-between bg-[#F2EFE7]">
            <Link
              href="/"
              onClick={() => onClose?.()}
              className="flex items-center gap-3 group"
            >
              {/* 2-Ring Monogram Logo */}
              <div className="w-9 h-9 rounded-full bg-[#171817] border border-[#171817] flex items-center justify-center p-1.5 group-hover:bg-[#F15A3B] group-hover:border-[#F15A3B] transition-colors duration-200 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className="w-full h-full">
                  <circle cx="25" cy="32" r="15" stroke="#F15A3B" className="group-hover:stroke-[#F2EFE7] transition-colors" strokeWidth="6" />
                  <circle cx="39" cy="32" r="15" stroke="#F2EFE7" strokeWidth="6" strokeOpacity="0.9" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold tracking-[0.04em] text-[#171817] text-sm uppercase">
                    CLOWNBROS
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-full bg-[#F15A3B] text-[#F2EFE7] font-semibold leading-none">
                    HQ
                  </span>
                </div>
                <span className="text-[10px] text-[#6B6A65] tracking-wider uppercase font-mono block mt-0.5">
                  Studio Console
                </span>
              </div>
            </Link>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-[#6B6A65] hover:text-[#171817] hover:bg-[#EAE9E4] lg:hidden transition-colors"
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
          </div>

          {/* Navigation links */}
          <div className="px-3 py-5 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B6A65] font-semibold">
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
                    "group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-display font-medium transition-all duration-150 border",
                    isActive
                      ? "bg-[#171817] text-[#F2EFE7] border-[#171817]"
                      : "bg-transparent text-[#171817] border-transparent hover:bg-[#EAE9E4] hover:border-[#171817]/[0.13]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        isActive ? "text-[#F15A3B]" : "text-[#6B6A65] group-hover:text-[#171817]"
                      )}
                    />
                    <span>{item.name}</span>
                  </div>

                  {item.badge ? (
                    <span
                      className={cn(
                        "text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold uppercase",
                        isActive
                          ? "bg-[#F15A3B] text-[#F2EFE7] border-[#F15A3B]"
                          : item.badgeVariant === "orange"
                          ? "bg-[#F15A3B]/10 text-[#D13F20] border-[#F15A3B]/30"
                          : "bg-[#EAE9E4] text-[#171817] border-[#171817]/[0.13]"
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight className="w-3.5 h-3.5 text-[#F15A3B]" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>

        {/* User Footer / Controls */}
        <div className="p-3 border-t border-[#171817]/[0.13] bg-[#EAE9E4]/60">
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#171817] flex items-center justify-center font-mono text-xs text-[#F2EFE7] font-bold shrink-0">
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-display font-semibold text-[#171817] truncate">
                  {user?.name || "Superadmin"}
                </p>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#3154D9]" />
                  <span className="text-[10px] font-mono uppercase text-[#3154D9] font-semibold tracking-wider">
                    {user?.role || "SUPERADMIN"}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Terminate Session"
              className="p-1.5 text-[#6B6A65] hover:text-[#F15A3B] hover:bg-[#FCEAE2] rounded-full transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
