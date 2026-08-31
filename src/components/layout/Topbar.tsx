"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Activity,
  Sparkles,
  RefreshCw,
  Search,
  Menu,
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
        // Auto-retry once after 2s in case Neon is warming up from sleep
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
    <header className="h-16 border-b border-[#E6DED2] bg-[#FAF8F4]/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 lg:ml-64 gap-2">
      {/* Left: Mobile Hamburger + Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E6DED2] text-[#1A1816] hover:bg-[#F3EEE5] lg:hidden shadow-sm transition-colors shrink-0"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-mono truncate">
          <span className="text-[#777065] hidden md:inline">CLOWNBROS HQ</span>
          <span className="text-border-strong hidden md:inline">/</span>
          <span className="text-[#9B7020] font-bold uppercase tracking-wider truncate text-[11px] sm:text-xs">
            {getBreadcrumb()}
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Quick Search Button */}
        {onSearchOpen && (
          <button
            type="button"
            onClick={onSearchOpen}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E6DED2] text-[#555048] hover:text-[#000000] hover:bg-[#F3EEE5] hover:border-[#DCC7A1] shadow-sm transition-all text-xs whitespace-nowrap shrink-0"
            title="Open Command Palette (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-[#8E8A84] shrink-0" />
            <span className="font-mono font-medium hidden md:inline">Quick Search...</span>
            <span className="font-mono font-medium md:hidden text-[11px]">Search</span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 bg-[#F3EEE5] rounded border border-[#E6DED2] text-[#555048] font-bold hidden sm:inline">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Live Neon DB Status */}
        <div
          onClick={() => checkDbHealth(false)}
          title="Click to ping Neon PostgreSQL connection"
          className="cursor-pointer group flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E6DED2] hover:bg-[#F3EEE5] hover:border-[#DCC7A1] shadow-sm transition-all whitespace-nowrap shrink-0"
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
                dbStatus === "error" && "bg-rose-500"
              )}
            />
          </span>

          <span className="text-[11px] font-mono tracking-tight text-[#555048] group-hover:text-[#000000] transition-colors whitespace-nowrap">
            {dbStatus === "connected" ? (
              <span className="flex items-center gap-1">
                <span className="text-[#1A1816] font-bold hidden sm:inline">Neon DB</span>
                <span className="text-emerald-600 font-bold text-[11px]">
                  {dbLatency ? `${dbLatency}ms` : "Active"}
                </span>
              </span>
            ) : dbStatus === "checking" ? (
              <span className="text-amber-600 font-bold">Pinging...</span>
            ) : (
              <span className="text-rose-600 font-bold">Offline</span>
            )}
          </span>

          <RefreshCw
            className={cn(
              "w-3 h-3 text-[#8E8A84] group-hover:text-[#000000] transition-transform shrink-0",
              dbStatus === "checking" && "animate-spin text-[#9B7020]"
            )}
          />
        </div>

        {/* Live Site Preview Link */}
        <a
          href={process.env.NEXT_PUBLIC_SITE_URL || "https://clownbros.vercel.app"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#DCC7A1] hover:bg-[#C8AF7E] text-[#1A1816] text-xs font-mono font-bold uppercase tracking-wide transition-all shadow-sm whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#1A1816] shrink-0" />
          <span className="hidden sm:inline">Live Studio</span>
          <span className="sm:hidden">Live</span>
          <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
        </a>
      </div>
    </header>
  );
}
