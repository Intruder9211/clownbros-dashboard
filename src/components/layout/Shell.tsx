"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Modal } from "@/components/ui/Modal";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  Layers,
  Briefcase,
  Cpu,
  Settings,
  Plus,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

interface ShellProps {
  children: React.ReactNode;
  user?: {
    name: string;
    email: string;
    role: string;
  } | null;
  unreadInquiriesCount?: number;
  activeJobsCount?: number;
}

export function Shell({
  children,
  user,
  unreadInquiriesCount = 0,
  activeJobsCount = 0,
}: ShellProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const commands = [
    { name: "Overview", href: "/", icon: LayoutDashboard, category: "Navigation" },
    { name: "Client Inquiries Inbox", href: "/inquiries", icon: MessageSquareText, category: "Navigation" },
    { name: "Services & Capabilities", href: "/services", icon: Layers, category: "Navigation" },
    { name: "Careers & Applicant Pipeline", href: "/jobs", icon: Briefcase, category: "Navigation" },
    { name: "Ecosystem & Ventures", href: "/ecosystem", icon: Cpu, category: "Navigation" },
    { name: "Agency Settings & Announcement", href: "/settings", icon: Settings, category: "Navigation" },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectCommand = (href: string) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setSearchQuery("");
    router.push(href);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#222222] flex flex-col lg:flex-row">
      <Sidebar
        user={user}
        unreadInquiriesCount={unreadInquiriesCount}
        activeJobsCount={activeJobsCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col bg-[#FAF8F4]">
        <Topbar
          onSearchOpen={() => setSearchOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64 max-w-7xl w-full mx-auto animate-fade-in bg-[#FAF8F4] min-w-0">
          {children}
        </main>
      </div>

      {/* Command Palette Modal */}
      <Modal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Command Palette"
        subtitle="Quick jump to any module or manage studio assets"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type a command or jump to page..."
            className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#E6DED2] text-sm text-[#222222] placeholder:text-[#8E8A84] focus:border-[#DCC7A1] focus:ring-2 focus:ring-[#DCC7A1]/30 shadow-sm"
          />

          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted px-2 py-1 font-bold">
              Actions & Routes
            </div>
            {filteredCommands.length === 0 ? (
              <div className="p-4 text-center text-xs text-text-muted">
                No matching actions found for "{searchQuery}"
              </div>
            ) : (
              filteredCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.name}
                    onClick={() => handleSelectCommand(cmd.href)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F3EEE5] border border-transparent hover:border-[#E6DED2] text-xs text-left group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-[#FAF8F4] border border-[#E6DED2] text-[#9B7020] group-hover:border-[#DCC7A1]">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[#1A1816] font-semibold">{cmd.name}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-[#9B7020] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
