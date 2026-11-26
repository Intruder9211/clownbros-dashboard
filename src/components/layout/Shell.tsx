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
  ArrowRight,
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
    <div className="min-h-screen bg-[#F2EFE7] text-[#171817] flex flex-col lg:flex-row">
      <Sidebar
        user={user}
        unreadInquiriesCount={unreadInquiriesCount}
        activeJobsCount={activeJobsCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col bg-[#F2EFE7]">
        <Topbar
          onSearchOpen={() => setSearchOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64 max-w-7xl w-full mx-auto animate-fade-in bg-[#F2EFE7] min-w-0">
          {children}
        </main>
      </div>

      {/* Command Palette Modal */}
      <Modal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Command Palette"
        subtitle="Quick jump to any studio module"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type a command or jump to page..."
            className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.15] text-sm text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B] focus:ring-2 focus:ring-[#F15A3B]/15"
          />

          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#6B6A65] px-2 py-1 font-semibold">
              Actions & Routes
            </div>
            {filteredCommands.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#6B6A65] font-mono">
                No matching actions found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              filteredCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.name}
                    onClick={() => handleSelectCommand(cmd.href)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#EAE9E4] border border-transparent hover:border-[#171817]/[0.13] text-xs text-left group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-[#F2EFE7] border border-[#171817]/[0.13] text-[#171817] group-hover:text-[#F15A3B] group-hover:border-[#F15A3B]/40 transition-colors">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-display text-sm text-[#171817] font-medium">
                        {cmd.name}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B6A65] group-hover:text-[#F15A3B] group-hover:translate-x-0.5 transition-all" />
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
