"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Building,
  Mail,
  Phone,
  MapPin,
  Globe,
  Share2,
  Megaphone,
  Sparkles,
  Save,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { Switch } from "@/components/ui/Switch";
import { toast } from "sonner";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    companyName: "ClownBros Digital Ltd.",
    tagline: "Modern Engineering Studio",
    primaryEmail: "hello@clownbros.com",
    supportEmail: "singhmohit101103@gmail.com",
    phone: "+1 (555) 019-2831",
    address: "Global / Remote HQ",
    instagramUrl: "https://instagram.com/clownbros",
    youtubeUrl: "https://youtube.com/@clownbros",
    linkedinUrl: "https://linkedin.com/company/clownbros",
    twitterUrl: "https://x.com/clownbros",
    githubUrl: "https://github.com/clownbros",
    announcementText: "EST. 2026 — MODERN ENGINEERING STUDIO",
    announcementActive: true,
    heroHeadline: "From Concept to Impact.",
    heroSubheadline: "We engineer high-performance digital products.",
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setForm({
          companyName: data.companyName || "ClownBros Digital Ltd.",
          tagline: data.tagline || "Modern Engineering Studio",
          primaryEmail: data.primaryEmail || "hello@clownbros.com",
          supportEmail: data.supportEmail || "singhmohit101103@gmail.com",
          phone: data.phone || "",
          address: data.address || "Global / Remote HQ",
          instagramUrl: data.instagramUrl || "https://instagram.com/clownbros",
          youtubeUrl: data.youtubeUrl || "https://youtube.com/@clownbros",
          linkedinUrl: data.linkedinUrl || "https://linkedin.com/company/clownbros",
          twitterUrl: data.twitterUrl || "https://x.com/clownbros",
          githubUrl: data.githubUrl || "https://github.com/clownbros",
          announcementText: data.announcementText || "EST. 2026 — MODERN ENGINEERING STUDIO",
          announcementActive: data.announcementActive !== undefined ? data.announcementActive : true,
          heroHeadline: data.heroHeadline || "From Concept to Impact.",
          heroSubheadline: data.heroSubheadline || "We engineer high-performance digital products.",
        });
      }
    } catch {
      toast.error("Failed to load company profile settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save settings");
      }

      toast.success("Agency profile & site settings saved successfully!", {
        description: "Live dynamic broadcast variables updated across all website endpoints.",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#D13F20]" />
        <span className="text-xs font-mono text-[#6B6A65]">Loading studio configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171817]">
            Agency Master Settings & Broadcast
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6A65] mt-1">
            Global studio parameters, announcement banner controls, hero copy, and communication channels.
          </p>
        </div>

        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] font-semibold text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm hover:shadow-md disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Live Announcement Bar */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] space-y-5 shadow-card">
          <div className="flex items-center justify-between pb-4 border-b border-[#171817]/[0.13] flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#D13F20]">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#171817]">
                  Site-Wide Announcement Broadcast Bar
                </h3>
                <p className="text-xs text-[#6B6A65]">
                  Displays at the top of the main website header for alerts, notices, and launches.
                </p>
              </div>
            </div>

            <Switch
              label="Enable Banner"
              checked={form.announcementActive}
              onChange={(checked) => setForm({ ...form, announcementActive: checked })}
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
              Announcement Message Copy
            </label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              placeholder="e.g. EST. 2026 — MODERN ENGINEERING STUDIO"
              className="w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B]"
            />
          </div>

          {/* Live Preview Box */}
          {form.announcementActive && (
            <div className="p-4 rounded-xl bg-[#FCEAE2] border border-[#F15A3B]/35 flex items-center gap-3 text-xs text-[#171817]">
              <span className="flex h-2.5 w-2.5 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#171817] text-[#F2EFE7] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F15A3B]"></span>
              </span>
              <span className="font-semibold font-mono tracking-wider">LIVE BANNER PREVIEW:</span>
              <span className="font-medium truncate">{form.announcementText || "No announcement text entered"}</span>
            </div>
          )}
        </div>

        {/* Section 2: Hero Section Copy */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] space-y-5 shadow-card">
          <div className="flex items-center gap-3 pb-4 border-b border-[#171817]/[0.13]">
            <div className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#D13F20]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#171817]">
                Hero Section Copy & Positioning
              </h3>
              <p className="text-xs text-[#6B6A65]">
                The primary high-impact headline and narrative intro on the studio homepage.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Main Hero Headline
              </label>
              <input
                type="text"
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                placeholder="From Concept to Impact."
                className="w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm font-display font-semibold text-[#171817] focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Hero Sub-headline / Narrative
              </label>
              <textarea
                rows={3}
                value={form.heroSubheadline}
                onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
                placeholder="We engineer high-performance digital products."
                className="w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] leading-relaxed focus:border-[#F15A3B]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Brand & Contact Info */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] space-y-5 shadow-card">
          <div className="flex items-center gap-3 pb-4 border-b border-[#171817]/[0.13]">
            <div className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#D13F20]">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#171817]">
                Studio Identity & Communication Channels
              </h3>
              <p className="text-xs text-[#6B6A65]">
                Official contact emails, phone numbers, and physical/remote HQ address.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Company / Brand Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="ClownBros Digital Ltd."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Studio Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="Modern Engineering Studio"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Primary Contact Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.primaryEmail}
                  onChange={(e) => setForm({ ...form, primaryEmail: e.target.value })}
                  placeholder="hello@clownbros.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Support / Client Inquiries Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                  placeholder="singhmohit101103@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Direct Telephone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 019-2831"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Physical / Headquarters Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Global / Remote HQ"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Social Media Networks */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] space-y-5 shadow-card">
          <div className="flex items-center gap-3 pb-4 border-b border-[#171817]/[0.13]">
            <div className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#D13F20]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#171817]">
                Social Networks & Public Hubs
              </h3>
              <p className="text-xs text-[#6B6A65]">
                Official studio URLs and handles linked in footer and contact hubs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                LinkedIn Company URL
              </label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/company/clownbros"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                X / Twitter Profile URL
              </label>
              <input
                type="url"
                value={form.twitterUrl}
                onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
                placeholder="https://x.com/clownbros"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                GitHub Organization URL
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/clownbros"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Instagram Profile URL
              </label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/clownbros"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                YouTube Channel URL
              </label>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                placeholder="https://youtube.com/@clownbros"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>
          </div>
        </div>

        {/* Floating / Sticky Save Footer */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] font-bold text-sm font-mono uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm hover:shadow-[0_0_25px_rgba(220,199,161,0.5)] disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save All Agency Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
