"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquareText,
  Search,
  Mail,
  Phone,
  Building,
  DollarSign,
  Calendar,
  Layers,
  Trash2,
  CheckCircle2,
  Clock,
  Archive,
  Eye,
  Loader2,
  FileEdit,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate, formatTimeAgo } from "@/lib/utils";
import { toast } from "sonner";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  budget: string | null;
  serviceNeeded: string | null;
  message: string;
  status: "NEW" | "IN_REVIEW" | "CONTACTED" | "ARCHIVED";
  internalNotes: string | null;
  createdAt: string;
}

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [internalNotes, setInternalNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const url =
        statusFilter === "ALL"
          ? "/api/inquiries"
          : `/api/inquiries?status=${statusFilter}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        setInquiries(await res.json());
      }
    } catch {
      toast.error("Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");

      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === id ? { ...inq, status: newStatus as any } : inq
        )
      );
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: newStatus as any });
      }
      toast.success(`Inquiry marked as ${newStatus}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleSaveNotes = async (id: string) => {
    setIsSavingNotes(true);
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internalNotes }),
      });
      if (!res.ok) throw new Error("Failed to save internal notes");

      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === id ? { ...inq, internalNotes } : inq
        )
      );
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry({ ...selectedInquiry, internalNotes });
      }
      toast.success("Internal notes updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to save notes");
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleDeleteInquiry = async (id: string, name: string) => {
    if (!confirm(`Delete inquiry from ${name}?`)) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete inquiry");
      toast.success("Inquiry removed from CRM");
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const q = searchQuery.toLowerCase();
    return (
      inq.name.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      (inq.company && inq.company.toLowerCase().includes(q)) ||
      (inq.serviceNeeded && inq.serviceNeeded.toLowerCase().includes(q)) ||
      inq.message.toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "NEW":
        return <Badge variant="gold">NEW LEAD</Badge>;
      case "IN_REVIEW":
        return <Badge variant="warning">IN REVIEW</Badge>;
      case "CONTACTED":
        return <Badge variant="success">CONTACTED</Badge>;
      case "ARCHIVED":
        return <Badge variant="outline">ARCHIVED</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171817]">
            Client Inquiries & CRM Leads
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6A65] mt-1">
            Manage incoming client discovery requests, project scopes, budgets, and internal notes.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#D13F20] bg-[#EAE9E4] px-4 py-2 rounded-xl border border-[#171817]/[0.13]">
          <span className="w-2 h-2 rounded-full bg-[#F15A3B]" />
          <span>Total Leads: {inquiries.length}</span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-2 border-b border-[#171817]/[0.13]">
        <div className="flex items-center gap-1.5 bg-[#EAE9E4] p-1.5 rounded-xl border border-[#171817]/[0.13] overflow-x-auto">
          {["ALL", "NEW", "IN_REVIEW", "CONTACTED", "ARCHIVED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all shrink-0 ${
                statusFilter === st
                  ? "bg-[#171817] text-[#FFFFFF] shadow-sm font-semibold"
                  : "text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[#6B6A65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads by name, email, company..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B] shadow-sm"
          />
        </div>
      </div>

      {/* Leads List */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#D13F20]" />
          <span className="text-xs font-mono text-[#6B6A65]">Syncing with Neon DB...</span>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs font-mono text-[#6B6A65]">
          No inquiries found matching current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInquiries.map((inq) => (
            <div
              key={inq.id}
              className={`p-6 rounded-2xl bg-[#FFFFFF] border transition-all duration-200 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                inq.status === "NEW"
                  ? "border-[#F15A3B]/35 shadow-[0_0_20px_rgba(220,199,161,0.1)]"
                  : "border-[#171817]/[0.13] hover:border-[#222322]"
              }`}
            >
              {/* Client Info */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3
                    onClick={() => {
                      setSelectedInquiry(inq);
                      setInternalNotes(inq.internalNotes || "");
                    }}
                    className="font-display text-base font-semibold text-[#171817] hover:text-[#171817] transition-colors cursor-pointer"
                  >
                    {inq.name}
                  </h3>
                  {inq.company && (
                    <span className="text-xs font-mono text-[#6B6A65] flex items-center gap-1">
                      <Building className="w-3 h-3 text-[#6B6A65]" />
                      {inq.company}
                    </span>
                  )}
                  {getStatusBadge(inq.status)}
                  <span className="text-[11px] font-mono text-[#6B6A65]">
                    {formatTimeAgo(inq.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#6B6A65]">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#6B6A65]" />
                    {inq.email}
                  </span>
                  {inq.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#6B6A65]" />
                      {inq.phone}
                    </span>
                  )}
                  {inq.budget && (
                    <span className="flex items-center gap-1 text-[#D13F20] font-semibold">
                      <DollarSign className="w-3.5 h-3.5" />
                      {inq.budget}
                    </span>
                  )}
                  {inq.serviceNeeded && (
                    <span className="flex items-center gap-1 text-[#171817]">
                      <Layers className="w-3.5 h-3.5 text-[#D13F20]" />
                      {inq.serviceNeeded}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#6B6A65] line-clamp-2 pt-1 leading-relaxed">
                  "{inq.message}"
                </p>

                {inq.internalNotes && (
                  <div className="pt-1.5 text-[11px] font-mono text-[#D13F20] flex items-center gap-1.5">
                    <FileEdit className="w-3.5 h-3.5" />
                    <span className="truncate">Internal note: {inq.internalNotes}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#171817]/[0.13]">
                <select
                  value={inq.status}
                  onChange={(e) => handleUpdateStatus(inq.id, e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs font-mono uppercase font-semibold text-[#171817] focus:border-[#F15A3B]"
                >
                  <option value="NEW">NEW</option>
                  <option value="IN_REVIEW">IN REVIEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>

                <button
                  onClick={() => {
                    setSelectedInquiry(inq);
                    setInternalNotes(inq.internalNotes || "");
                  }}
                  className="px-4 py-2 rounded-lg bg-[#171817] hover:bg-[#222322] border border-[#F15A3B] text-xs font-mono uppercase text-[#D13F20] transition-all flex items-center gap-1.5 font-semibold"
                >
                  <Eye className="w-3.5 h-3.5 text-[#D13F20]" />
                  <span>Inspect Lead</span>
                </button>

                <button
                  onClick={() => handleDeleteInquiry(inq.id, inq.name)}
                  className="p-2 text-[#6B6A65] hover:text-rose-400 hover:bg-[#EAE9E4] rounded-lg transition-colors"
                  title="Delete Lead"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INQUIRY DETAIL MODAL */}
      <Modal
        isOpen={!!selectedInquiry}
        onClose={() => setSelectedInquiry(null)}
        title={selectedInquiry ? `Lead Dossier: ${selectedInquiry.name}` : "Lead Dossier"}
        subtitle={`Received on ${formatDate(selectedInquiry?.createdAt)}`}
        maxWidth="2xl"
      >
        {selectedInquiry && (
          <div className="space-y-5">
            {/* Metadata Grid */}
            <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <span className="text-[#6B6A65] block">Client Name:</span>
                <span className="text-[#171817] font-semibold">{selectedInquiry.name}</span>
              </div>
              <div>
                <span className="text-[#6B6A65] block">Company:</span>
                <span className="text-[#171817]">{selectedInquiry.company || "Independent"}</span>
              </div>
              <div>
                <span className="text-[#6B6A65] block">Direct Email:</span>
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="text-[#D13F20] hover:underline select-all"
                >
                  {selectedInquiry.email}
                </a>
              </div>
              <div>
                <span className="text-[#6B6A65] block">Phone Number:</span>
                <span className="text-[#171817] select-all">
                  {selectedInquiry.phone || "—"}
                </span>
              </div>
              <div>
                <span className="text-[#6B6A65] block">Target Budget:</span>
                <span className="text-[#D13F20] font-semibold">
                  {selectedInquiry.budget || "Not Specified"}
                </span>
              </div>
              <div>
                <span className="text-[#6B6A65] block">Capability Requested:</span>
                <span className="text-[#171817]">
                  {selectedInquiry.serviceNeeded || "General Consulting"}
                </span>
              </div>
            </div>

            {/* Message Payload */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Client Project Scope & Message
              </label>
              <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs sm:text-sm text-[#171817] leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.message}
              </div>
            </div>

            {/* Internal Admin Notes */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1.5 font-semibold">
                Confidential Admin Notes & Next Steps
              </label>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Log call outcomes, NDA status, proposal links, and quote estimates..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-xs text-[#171817] focus:border-[#F15A3B] leading-relaxed"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  disabled={isSavingNotes}
                  onClick={() => handleSaveNotes(selectedInquiry.id)}
                  className="px-5 py-2 rounded-xl bg-[#171817] hover:bg-[#222322] border border-[#F15A3B] text-xs font-mono uppercase text-[#D13F20] flex items-center gap-1.5 font-semibold"
                >
                  {isSavingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Notes</span>
                </button>
              </div>
            </div>

            {/* Status Control Footer */}
            <div className="pt-4 border-t border-[#171817]/[0.13] flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-[#6B6A65]">Status:</span>
                {getStatusBadge(selectedInquiry.status)}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "IN_REVIEW")}
                  className="px-3.5 py-1.5 rounded-lg bg-status-warning/20 hover:bg-status-warning/30 text-amber-300 border border-status-warning/40 text-xs font-mono uppercase font-semibold"
                >
                  Review
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "CONTACTED")}
                  className="px-3.5 py-1.5 rounded-lg bg-status-success/20 hover:bg-status-success/30 text-emerald-400 border border-status-success/40 text-xs font-mono uppercase font-semibold"
                >
                  Mark Contacted
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedInquiry.id, "ARCHIVED")}
                  className="px-3.5 py-1.5 rounded-lg bg-[#171817] hover:bg-[#222322] border border-[#F15A3B] text-xs font-mono uppercase text-[#6B6A65] font-semibold"
                >
                  Archive
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
