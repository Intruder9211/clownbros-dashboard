"use client";

import React, { useState, useEffect } from "react";
import {
  Cpu,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Sparkles,
  Activity,
  Globe,
  Loader2,
  Search,
  CheckCircle2,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/ui/Modal";
import { toast } from "sonner";

interface EcosystemItem {
  id: string;
  title: string;
  category: string;
  tagline: string | null;
  description: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  metrics: string | null;
  featured: boolean;
  isActive: boolean;
  order: number;
}

export default function EcosystemPage() {
  const [items, setItems] = useState<EcosystemItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EcosystemItem | null>(null);
  const [form, setForm] = useState({
    title: "",
    category: "Internal Engine",
    tagline: "",
    description: "",
    logoUrl: "",
    websiteUrl: "",
    metrics: "",
    featured: false,
    isActive: true,
    order: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchEcosystem = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/ecosystem", { cache: "no-store" });
      if (res.ok) setItems(await res.json());
    } catch {
      toast.error("Failed to load ecosystem items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEcosystem();
  }, []);

  const handleOpenModal = (item?: EcosystemItem) => {
    if (item) {
      setEditingItem(item);
      setForm({
        title: item.title || "",
        category: item.category || "Internal Engine",
        tagline: item.tagline || "",
        description: item.description || "",
        logoUrl: item.logoUrl || "",
        websiteUrl: item.websiteUrl || "",
        metrics: item.metrics || "",
        featured: Boolean(item.featured),
        isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
        order: item.order || 0,
      });
    } else {
      setEditingItem(null);
      setForm({
        title: "",
        category: "Internal Engine",
        tagline: "High-performance Edge Architecture",
        description: "",
        logoUrl: "",
        websiteUrl: "https://clownbros.com",
        metrics: "Sub-50ms TTFB • 99.99% SLA",
        featured: false,
        isActive: true,
        order: items.length + 1,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editingItem ? `/api/ecosystem/${editingItem.id}` : "/api/ecosystem";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save ecosystem item");
      }

      toast.success(editingItem ? "Ecosystem node updated successfully!" : "New ecosystem node deployed!");
      setIsModalOpen(false);
      fetchEcosystem();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete ecosystem node "${title}"?`)) return;
    try {
      const res = await fetch(`/api/ecosystem/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Ecosystem item deleted");
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleToggleActive = async (item: EcosystemItem) => {
    try {
      const res = await fetch(`/api/ecosystem/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (!res.ok) throw new Error("Status update failed");
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isActive: !i.isActive } : i))
      );
      toast.success(`Item ${!item.isActive ? "Activated" : "Deactivated"}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update");
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesCat = categoryFilter === "ALL" || item.category === categoryFilter;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.metrics && item.metrics.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171817]">
            Ecosystem & Ventures Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6A65] mt-1">
            Manage ClownBros internal framework nodes, incubated ventures, cloud nodes, and partner alliances.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-5 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Ecosystem Node</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-[#171817]/[0.13]">
        <div className="flex items-center gap-1.5 bg-[#EAE9E4] p-1.5 rounded-xl border border-[#171817]/[0.13] overflow-x-auto shrink-0">
          {["ALL", "Autonomous AI OS", "Dev Tooling & AI", "Headless Commerce", "PWA & Doc Systems"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? "bg-[#171817] text-[#FFFFFF] shadow-sm font-semibold"
                  : "text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[#6B6A65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ecosystem ventures..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B] shadow-sm"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#D13F20]" />
          <span className="text-xs font-mono text-[#6B6A65]">Syncing with Neon DB...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs font-mono text-[#6B6A65]">
          No ecosystem items found. Click "+ Add Ecosystem Node" to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-6 rounded-2xl bg-[#FFFFFF] border transition-all duration-200 shadow-card flex flex-col justify-between group ${
                item.isActive ? "border-[#171817]/[0.13] hover:border-[#F15A3B]" : "border-[#171817]/[0.13]/40 opacity-60"
              }`}
            >
              <div>
                {/* Top Badge */}
                <div className="flex items-center justify-between pb-3 border-b border-[#171817]/[0.13] mb-3">
                  <Badge variant="outline">{item.category}</Badge>
                  <div className="flex items-center gap-2">
                    {item.featured && <Badge variant="gold">Featured</Badge>}
                    <button
                      onClick={() => handleToggleActive(item)}
                      className="px-2 py-0.5 rounded text-[11px] font-mono uppercase transition-colors"
                    >
                      {item.isActive ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> LIVE
                        </span>
                      ) : (
                        <span className="text-rose-400 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> OFF
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="p-1.5 rounded-lg text-[#9E9B93] hover:text-[#D13F20] hover:bg-[#EAE9E4] border border-transparent hover:border-[#171817]/[0.13] transition-colors"
                      title="Edit Node"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-1.5 rounded-lg text-[#9E9B93] hover:text-rose-400 hover:bg-[#EAE9E4] border border-transparent hover:border-[#171817]/[0.13] transition-colors"
                      title="Delete Node"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3
                  onClick={() => handleOpenModal(item)}
                  className="font-display text-lg font-semibold text-[#171817] group-hover:text-[#171817] transition-colors cursor-pointer"
                >
                  {item.title}
                </h3>
                {item.tagline && (
                  <p className="text-xs font-mono text-[#D13F20] mt-1">
                    {item.tagline}
                  </p>
                )}

                <p className="text-xs text-[#6B6A65] mt-2.5 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>

                {/* URL and Metric Bar */}
                <div className="mt-4 space-y-2">
                  {item.metrics && (
                    <div className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-[11px] font-mono text-[#171817] flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-[#D13F20] shrink-0" />
                      <span className="truncate font-semibold">{item.metrics}</span>
                    </div>
                  )}

                  {item.websiteUrl && (
                    <div className="flex items-center gap-1.5 text-xs font-mono text-[#6B6A65] truncate">
                      <Globe className="w-3.5 h-3.5 text-[#D13F20] shrink-0" />
                      <a
                        href={item.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate hover:text-[#D13F20] underline text-[11px]"
                      >
                        {item.websiteUrl.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 pt-3 border-t border-[#171817]/[0.13] flex items-center justify-between text-[11px] font-mono">
                <button
                  onClick={() => handleOpenModal(item)}
                  className="text-[#D13F20] hover:text-[#171817] font-bold underline flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Venture</span>
                </button>

                {item.websiteUrl ? (
                  <a
                    href={item.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#171817] hover:bg-[#F15A3B] text-[#F2EFE7] font-bold flex items-center gap-1 shadow-sm transition-all"
                  >
                    <span>Launch Platform</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-[#6B6A65]">No URL Set</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit: ${editingItem.title}` : "Deploy New Ecosystem Node"}
        subtitle="Manage live venture entries and production URLs"
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
                Platform / Venture Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. The ClownFounder"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B] shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B] font-bold shadow-sm"
              >
                <option value="Autonomous AI OS">Autonomous AI OS</option>
                <option value="Dev Tooling & AI">Dev Tooling & AI</option>
                <option value="Headless Commerce">Headless Commerce</option>
                <option value="PWA & Doc Systems">PWA & Doc Systems</option>
                <option value="Internal Engine">Internal Engine</option>
                <option value="Cloud Node & Lab">Cloud Node & Lab</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
              Live Platform / Website URL *
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                required
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                placeholder="https://theclownfounder.vercel.app/"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B] shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
              Short Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Autonomous AI Executive Team with founder-in-the-loop approvals"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B] shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detailed overview of technical architecture, venture thesis, or autonomous operations"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B] leading-relaxed shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
              Tech Stack Tags / Metrics Pill
            </label>
            <input
              type="text"
              value={form.metrics}
              onChange={(e) => setForm({ ...form, metrics: e.target.value })}
              placeholder="e.g. Multi-Agent AI • Next.js 15 • Command Center"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B] shadow-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13]">
            <Switch
              label="Live / Active"
              checked={form.isActive}
              onChange={(checked) => setForm({ ...form, isActive: checked })}
            />
            <Switch
              label="Featured Venture"
              checked={form.featured}
              onChange={(checked) => setForm({ ...form, featured: checked })}
            />
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-bold">
                Display Order
              </label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#171817]/[0.13] flex items-center justify-end gap-3 sticky bottom-0 bg-[#FFFFFF] py-2 z-10">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-[#171817]/25 text-xs font-mono uppercase text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{editingItem ? "Update Venture Node" : "Deploy Venture Node"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
