"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  RefreshCw,
  Search,
  Menu,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TopbarProps {
  onSearchOpen?: () => void;
  onToggleMobileMenu?: () => void;
}

export function Topbar({ onSearchOpen, onToggleMobileMenu }: TopbarProps) {
  const pathname = usePathname();
  const [dbLatency, setDbLatency] = useState<number | null>(null);
  const [dbStatus, setDbStatus] = useState<"connected" | "checking" | "error">("checking");

  const checkDbHealth = async (isRetry = false) => {
    if (!isRetry) setDbStatus("checking");
    const start = Date.now();
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      const clientLatency = Date.now() - start;
      if (res.ok && data.status === "connected") {
        setDbLatency(data.latencyMs ?? clientLatency);
        setDbStatus("connected");
      } else if (!isRetry) {
        setTimeout(() => checkDbHealth(true), 2000);
      } else {
        setDbStatus("error");
      }
    } catch {
      if (!isRetry) {
        setTimeout(() => checkDbHealth(true), 2000);
      } else {
        setDbStatus("error");
      }
    }
  };

  useEffect(() => {
    checkDbHealth();
    const interval = setInterval(checkDbHealth, 45000);
    return () => clearInterval(interval);
  }, []);

  const getBreadcrumb = () => {
    if (pathname === "/") return "Overview";
    if (pathname.startsWith("/inquiries")) return "Client Leads CRM";
    if (pathname.startsWith("/services")) return "Services & Tech Stack";
    if (pathname.startsWith("/jobs")) return "Careers & Talent Pipeline";
    if (pathname.startsWith("/ecosystem")) return "Ecosystem & Ventures";
    if (pathname.startsWith("/settings")) return "Agency Master Settings";
    return "HQ";
  };

  return (
    <header className="h-16 border-b border-[#171817]/[0.13] bg-[#F2EFE7]/85 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 lg:ml-64 gap-2">
      {/* Left: Mobile Hamburger + Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="p-2 rounded-full bg-[#FFFFFF] border border-[#171817]/[0.15] text-[#171817] hover:bg-[#171817] hover:text-[#F2EFE7] lg:hidden transition-colors shrink-0"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-mono truncate">
          <span className="text-[#6B6A65] hidden md:inline tracking-wider">CLOWNBROS HQ</span>
          <span className="text-[#171817]/30 hidden md:inline">/</span>
          <span className="text-[#F15A3B] font-semibold uppercase tracking-wider truncate text-[11px] sm:text-xs">
            {getBreadcrumb()}
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Quick Search Button */}
        {onSearchOpen && (
          <button
            type="button"
            onClick={onSearchOpen}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#171817]/[0.15] text-[#6B6A65] hover:text-[#171817] hover:border-[#171817] transition-all text-xs whitespace-nowrap shrink-0"
            title="Open Command Palette (⌘K)"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono hidden md:inline">Search...</span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 bg-[#EAE9E4] rounded-full text-[#171817] font-semibold hidden sm:inline">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Live Neon DB Status */}
        <button
          type="button"
          onClick={() => checkDbHealth(false)}
          title="Click to ping Neon PostgreSQL connection"
          className="cursor-pointer group flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#171817]/[0.15] hover:border-[#171817] transition-all whitespace-nowrap shrink-0"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            {dbStatus === "connected" && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span
              className={cn(
                "relative inline-flex rounded-full h-2 w-2",
                dbStatus === "connected" && "bg-emerald-500",
                dbStatus === "checking" && "bg-amber-500 animate-pulse",
                dbStatus === "error" && "bg-[#F15A3B]"
              )}
            />
          </span>

          <span className="text-[11px] font-mono tracking-tight text-[#6B6A65] group-hover:text-[#171817] transition-colors whitespace-nowrap">
            {dbStatus === "connected" ? (
              <span className="flex items-center gap-1">
                <span className="text-[#171817] font-semibold hidden sm:inline">Neon DB</span>
                <span className="text-emerald-700 font-semibold text-[11px]">
                  {dbLatency ? `${dbLatency}ms` : "Active"}
                </span>
              </span>
            ) : dbStatus === "checking" ? (
              <span className="text-amber-700 font-semibold">Pinging...</span>
            ) : (
              <span className="text-[#F15A3B] font-semibold">Offline</span>
            )}
          </span>

          <RefreshCw
            className={cn(
              "w-3 h-3 text-[#6B6A65] group-hover:text-[#171817] transition-transform shrink-0",
              dbStatus === "checking" && "animate-spin text-[#F15A3B]"
            )}
          />
        </button>

        {/* Live Site Preview Link */}
        <a
          href={process.env.NEXT_PUBLIC_SITE_URL || "https://clownbros.vercel.app"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-studio-primary !py-1.5 !px-3.5 !text-xs whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline">Live Studio</span>
          <span className="sm:hidden">Live</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>
    </header>
  );
}
