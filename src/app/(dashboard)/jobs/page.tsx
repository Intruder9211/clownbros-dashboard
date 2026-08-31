"use client";

import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Users,
  Search,
  ExternalLink,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Award,
  Loader2,
  DollarSign,
  MapPin,
  Save,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/ui/Modal";
import { TagInput } from "@/components/ui/TagInput";
import { formatDate, formatTimeAgo } from "@/lib/utils";
import { toast } from "sonner";

interface Job {
  id: string;
  slug: string;
  title: string;
  category: string;
  type: string;
  rate: string | null;
  location: string;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  featured: boolean;
  isActive: boolean;
  order: number;
  _count?: { JobApplication?: number; applications?: number };
}

interface JobApplication {
  id: string;
  jobId: string;
  Job?: { title: string; category?: string; slug?: string } | null;
  job?: { title: string; category?: string; slug?: string } | null;
  applicantName: string;
  applicantEmail: string;
  phone: string | null;
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  resumeUrl: string | null;
  coverLetter: string | null;
  status: "PENDING" | "REVIEWING" | "SHORTLISTED" | "REJECTED" | "HIRED";
  notes: string | null;
  createdAt: string;
}

export default function JobsPage() {
  const [activeTab, setActiveTab] = useState<"jobs" | "applications">("jobs");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Job modal state
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [jobForm, setJobForm] = useState({
    title: "",
    slug: "",
    category: "Engineering",
    type: "Full-Time / Contract",
    rate: "$140 - $200 / hr",
    location: "Remote (Global)",
    skills: [] as string[],
    description: "",
    responsibilities: [] as string[],
    requirements: [] as string[],
    featured: false,
    isActive: true,
    order: 0,
  });
  const [isSubmittingJob, setIsSubmittingJob] = useState(false);

  // Application detail modal
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [appNotes, setAppNotes] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsRes, appsRes] = await Promise.all([
        fetch("/api/jobs", { cache: "no-store" }),
        fetch("/api/applications", { cache: "no-store" }),
      ]);
      if (jobsRes.ok) setJobs(await jobsRes.json());
      if (appsRes.ok) setApplications(await appsRes.json());
    } catch {
      toast.error("Failed to load jobs & pipeline data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenJobModal = (job?: Job) => {
    if (job) {
      setEditingJob(job);
      setJobForm({
        title: job.title || "",
        slug: job.slug || "",
        category: job.category || "Engineering",
        type: job.type || "Full-Time / Contract",
        rate: job.rate || "$140 - $200 / hr",
        location: job.location || "Remote (Global)",
        skills: Array.isArray(job.skills) ? [...job.skills] : [],
        description: job.description || "",
        responsibilities: Array.isArray(job.responsibilities) ? [...job.responsibilities] : [],
        requirements: Array.isArray(job.requirements) ? [...job.requirements] : [],
        featured: Boolean(job.featured),
        isActive: job.isActive !== undefined ? Boolean(job.isActive) : true,
        order: job.order || 0,
      });
    } else {
      setEditingJob(null);
      setJobForm({
        title: "",
        slug: "",
        category: "Engineering",
        type: "Full-Time / Contract",
        rate: "$140 - $200 / hr",
        location: "Remote (Global)",
        skills: ["Next.js", "TypeScript", "PostgreSQL"],
        description: "",
        responsibilities: [
          "Architect clean, high-performance distributed frontend/backend features",
          "Collaborate with studio engineering leads and client founders",
        ],
        requirements: [
          "4+ years of professional full-stack development experience",
          "Demonstrated mastery of React 19, TypeScript, and database design",
        ],
        featured: false,
        isActive: true,
        order: jobs.length + 1,
      });
    }
    setIsJobModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setJobForm((prev) => ({
      ...prev,
      title: val,
      slug: editingJob ? prev.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingJob(true);
    try {
      const url = editingJob ? `/api/jobs/${editingJob.id}` : "/api/jobs";
      const method = editingJob ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobForm),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to save job position");
      }

      toast.success(editingJob ? "Job opening updated successfully!" : "New job opening published live!");
      setIsJobModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to save job");
    } finally {
      setIsSubmittingJob(false);
    }
  };

  const handleDeleteJob = async (id: string, title: string) => {
    if (!confirm(`Delete job opening "${title}"?`)) return;
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete job");
      toast.success("Job opening removed");
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleToggleJobActive = async (job: Job) => {
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !job.isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, isActive: !j.isActive } : j))
      );
      toast.success(`Job ${!job.isActive ? "Activated" : "Deactivated"}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update");
    }
  };

  // --- APPLICATION STATUS UPDATES ---
  const handleUpdateAppStatus = async (appId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: newStatus as any } : a))
      );
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp({ ...selectedApp, status: newStatus as any });
      }
      toast.success(`Candidate moved to ${newStatus}`);
    } catch (err: any) {
      toast.error(err.message || "Status update failed");
    }
  };

  const handleSaveAppNotes = async (appId: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: appNotes }),
      });
      if (!res.ok) throw new Error("Failed to save notes");
      toast.success("Recruiter notes saved");
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, notes: appNotes } : a))
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to save notes");
    }
  };

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (j.skills && j.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const filteredApplications = applications.filter((a) => {
    const matchesStatus = statusFilter === "ALL" || a.status === statusFilter;
    const matchesSearch =
      a.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ((a.Job?.title || a.job?.title || "").toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1816]">
            Careers & Talent Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-[#555048] mt-1">
            Manage open contract roles, hourly rates, candidate portfolios, and recruitment dossiers.
          </p>
        </div>

        <button
          onClick={() => handleOpenJobModal()}
          className="px-5 py-2.5 rounded-xl bg-[#DCC7A1] text-[#1A1816] hover:bg-[#C8AF7E] text-[#1A1816] text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Opening</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-[#E6DED2]">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-[#F3EEE5] p-1.5 rounded-xl border border-[#E6DED2] overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === "jobs" ? "bg-[#26231F] text-[#FFFFFF] font-bold shadow-sm"
                : "text-[#4A453E] hover:text-[#000000] hover:bg-[#EAE2D5] font-bold"
            }`}
          >
            Open Positions ({jobs.length})
          </button>
          <button
            onClick={() => setActiveTab("applications")}
            className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === "applications" ? "bg-[#26231F] text-[#FFFFFF] font-bold shadow-sm"
                : "text-[#4A453E] hover:text-[#000000] hover:bg-[#EAE2D5] font-bold"
            }`}
          >
            Candidate Pipeline ({applications.length})
          </button>
        </div>

        {/* Filters & Search */}
        <div className="flex items-center gap-3">
          {activeTab === "applications" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E6DED2] text-xs text-[#1A1816] font-mono uppercase font-bold focus:border-[#DCC7A1] shadow-sm"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="REVIEWING">Reviewing</option>
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="HIRED">Hired</option>
              <option value="REJECTED">Rejected</option>
            </select>
          )}

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-[#8E8A84] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search positions or candidates..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E6DED2] text-xs text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1] shadow-sm"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#9B7020]" />
          <span className="text-xs font-mono text-[#555048]">Syncing with Neon DB...</span>
        </div>
      ) : activeTab === "jobs" ? (
        /* JOBS LIST */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredJobs.length === 0 ? (
            <div className="col-span-2 p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#E6DED2] text-xs font-mono text-[#777065] shadow-sm">
              No job openings found. Click "+ Post New Opening" to create one.
            </div>
          ) : (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                className={`p-6 rounded-2xl bg-[#FFFFFF] border transition-all duration-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 flex flex-col justify-between group ${
                  job.isActive ? "border-[#E6DED2] hover:border-[#DCC7A1]" : "border-[#E6DED2]/40 opacity-60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#E6DED2] mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline">{job.category}</Badge>
                      <Badge variant="gold">{job.type}</Badge>
                      {job.featured && <Badge variant="success">Featured</Badge>}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleJobActive(job)}
                        className="px-2 py-0.5 rounded text-[11px] font-mono uppercase transition-colors"
                        title={job.isActive ? "Deactivate" : "Activate"}
                      >
                        {job.isActive ? (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> LIVE
                          </span>
                        ) : (
                          <span className="text-rose-600 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> DRAFT
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => handleOpenJobModal(job)}
                        className="p-1.5 rounded-lg text-[#8E8A84] hover:text-[#9B7020] hover:bg-[#F3EEE5] border border-transparent hover:border-[#E6DED2] transition-colors"
                        title="Edit Job Opening"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job.id, job.title)}
                        className="p-1.5 rounded-lg text-[#8E8A84] hover:text-rose-500 hover:bg-[#F3EEE5] border border-transparent hover:border-[#E6DED2] transition-colors"
                        title="Delete Job Opening"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3
                    onClick={() => handleOpenJobModal(job)}
                    className="font-serif text-lg font-bold text-[#1A1816] group-hover:text-[#9B7020] transition-colors cursor-pointer"
                  >
                    {job.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-[#5B5B5B] font-mono">
                    {job.rate && (
                      <span className="flex items-center gap-1 text-[#9B7020] font-bold">
                        <DollarSign className="w-3.5 h-3.5" />
                        {job.rate}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#8E8A84]" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1 text-[#8E8A84]">
                      <Users className="w-3.5 h-3.5" />
                      {job._count?.JobApplication || job._count?.applications || 0} applicants
                    </span>
                  </div>

                  <p className="text-xs text-[#5B5B5B] mt-3 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Skills tags */}
                  {job.skills && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {job.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-mono px-2.5 py-0.5 rounded-lg bg-[#F3EEE5] border border-[#E6DED2] text-[#222222] font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-[#E6DED2] flex items-center justify-between text-[11px] font-mono text-[#8E8A84]">
                  <span>Slug: /{job.slug}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleOpenJobModal(job)}
                      className="text-[#9B7020] hover:text-[#7D5A18] font-bold underline flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("applications");
                        setSearchQuery(job.title);
                      }}
                      className="text-[#5B5B5B] hover:text-[#1A1816] font-bold underline"
                    >
                      Candidates →
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* CANDIDATE APPLICATIONS VIEW */
        <div className="space-y-3">
          {filteredApplications.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#E6DED2] text-xs font-mono text-[#777065]">
              No job applications found matching filter.
            </div>
          ) : (
            filteredApplications.map((app) => (
              <div
                key={app.id}
                className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E6DED2] hover:border-[#DCC7A1] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h4 className="font-serif text-base font-semibold text-[#1A1816]">
                      {app.applicantName}
                    </h4>
                    <span className="text-xs font-mono text-[#9B7020]">
                      → {app.Job?.title || app.job?.title || "Role Opening"}
                    </span>
                    <span className="text-[10px] font-mono text-[#777065]">
                      {formatTimeAgo(app.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#555048] font-mono">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#777065]" />
                      {app.applicantEmail}
                    </span>
                    {app.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#777065]" />
                        {app.phone}
                      </span>
                    )}
                  </div>

                  {/* Links */}
                  <div className="flex items-center gap-3 pt-1 text-xs">
                    {app.portfolioUrl && (
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#9B7020] hover:text-[#9B7020] flex items-center gap-1 underline font-mono text-[11px]"
                      >
                        <span>Portfolio</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {app.linkedinUrl && (
                      <a
                        href={app.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#9B7020] hover:text-[#9B7020] flex items-center gap-1 underline font-mono text-[11px]"
                      >
                        <span>LinkedIn</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#9B7020] hover:text-[#9B7020] flex items-center gap-1 underline font-mono text-[11px]"
                      >
                        <span>Resume</span>
                        <FileText className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Status Switcher & Detail Trigger */}
                <div className="flex items-center gap-3 shrink-0">
                  <select
                    value={app.status}
                    onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#F9F6F0] border border-[#E6DED2] text-xs font-mono uppercase font-semibold text-[#1A1816] focus:border-[#DCC7A1]"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="REVIEWING">REVIEWING</option>
                    <option value="SHORTLISTED">SHORTLISTED</option>
                    <option value="HIRED">HIRED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>

                  <button
                    onClick={() => {
                      setSelectedApp(app);
                      setAppNotes(app.notes || "");
                    }}
                    className="px-4 py-2 rounded-lg bg-[#DCC7A1] hover:bg-[#C8AF7E] text-xs font-mono uppercase text-[#1A1816] font-bold transition-all font-semibold"
                  >
                    Review Dossier
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* JOB CREATION / EDIT MODAL */}
      <Modal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        title={editingJob ? `Edit Job Opening` : "Create New Job Opening"}
        subtitle={editingJob ? `Editing: ${editingJob.title}` : "Live dynamic sync to ClownBros careers board"}
        maxWidth="3xl"
      >
        <form onSubmit={handleSaveJob} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Position Title *
              </label>
              <input
                type="text"
                required
                value={jobForm.title || ""}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Senior Full-Stack Founding Engineer"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1] focus:ring-1 focus:ring-[#DCC7A1]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Category
              </label>
              <select
                value={jobForm.category || "Engineering"}
                onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] focus:border-[#DCC7A1] focus:ring-1 focus:ring-[#DCC7A1]/30"
              >
                <option value="Engineering">Engineering</option>
                <option value="AI/ML">AI / Machine Learning</option>
                <option value="DevOps & Cloud">DevOps & Cloud</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Security">Security & Audit</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Employment Type
              </label>
              <input
                type="text"
                value={jobForm.type || ""}
                onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                placeholder="Full-Time / Contract"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Rate / Compensation
              </label>
              <input
                type="text"
                value={jobForm.rate || ""}
                onChange={(e) => setJobForm({ ...jobForm, rate: e.target.value })}
                placeholder="$140 - $200 / hr"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1] font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Location
              </label>
              <input
                type="text"
                value={jobForm.location || ""}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                placeholder="Remote (Global)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] font-semibold">
                URL Slug *
              </label>
              <span className="text-[11px] font-mono text-[#777065]">Unique route identifier</span>
            </div>
            <input
              type="text"
              required
              value={jobForm.slug || ""}
              onChange={(e) => setJobForm({ ...jobForm, slug: e.target.value })}
              placeholder="senior-fullstack-founding-engineer"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#7D5A18] font-mono focus:border-[#DCC7A1]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
              Job Description *
            </label>
            <textarea
              rows={3}
              required
              value={jobForm.description || ""}
              onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              placeholder="High-level mission, engineering mandate, and studio impact"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-[#8E8A84] focus:border-[#DCC7A1] leading-relaxed"
            />
          </div>

          {/* Tag inputs for Skills, Responsibilities, Requirements */}
          <TagInput
            label="Required Skills & Tech Stack"
            tags={jobForm.skills}
            onChange={(tags) => setJobForm({ ...jobForm, skills: tags })}
            placeholder="Type skill (e.g. Next.js, Rust, Go) and press Enter..."
          />

          <TagInput
            label="Key Responsibilities"
            tags={jobForm.responsibilities}
            onChange={(tags) => setJobForm({ ...jobForm, responsibilities: tags })}
            placeholder="Type responsibility and press Enter..."
          />

          <TagInput
            label="Qualifications & Requirements"
            tags={jobForm.requirements}
            onChange={(tags) => setJobForm({ ...jobForm, requirements: tags })}
            placeholder="Type requirement and press Enter..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F9F6F0] border border-[#E6DED2]">
            <Switch
              label="Live / Active Opening"
              description="Visible to applicants on public website"
              checked={jobForm.isActive}
              onChange={(checked) => setJobForm({ ...jobForm, isActive: checked })}
            />
            <Switch
              label="Featured Role"
              description="Highlight at top of careers list"
              checked={jobForm.featured}
              onChange={(checked) => setJobForm({ ...jobForm, featured: checked })}
            />
          </div>

          {/* Sticky Action Footer */}
          <div className="pt-4 border-t border-[#E6DED2] flex items-center justify-end gap-3 sticky bottom-0 bg-[#FFFFFF] py-2 z-10">
            <button
              type="button"
              onClick={() => setIsJobModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-[#D4C9B8] text-xs font-mono uppercase text-[#332F2A] hover:text-[#000000] hover:bg-[#EAE2D5] font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingJob}
              className="px-6 py-2.5 rounded-xl bg-[#DCC7A1] text-[#1A1816] hover:bg-[#C8AF7E] text-[#1A1816] text-xs font-semibold font-mono uppercase tracking-wider flex items-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50"
            >
              {isSubmittingJob ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Role...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{editingJob ? "Update Job Opening" : "Publish Job Opening"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* APPLICANT DETAIL MODAL */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `Applicant: ${selectedApp.applicantName}` : "Applicant Dossier"}
        subtitle={`Applied for ${selectedApp?.Job?.title || selectedApp?.job?.title || "Role"} • ${formatDate(selectedApp?.createdAt)}`}
        maxWidth="2xl"
      >
        {selectedApp && (
          <div className="space-y-5">
            {/* Quick Contact & Links */}
            <div className="p-4 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <span className="text-[#777065] block">Email:</span>
                <span className="text-[#1A1816] select-all font-semibold">{selectedApp.applicantEmail}</span>
              </div>
              {selectedApp.phone && (
                <div>
                  <span className="text-[#777065] block">Phone:</span>
                  <span className="text-[#1A1816] select-all">{selectedApp.phone}</span>
                </div>
              )}
              {selectedApp.portfolioUrl && (
                <div>
                  <span className="text-[#777065] block">Portfolio:</span>
                  <a
                    href={selectedApp.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#9B7020] hover:underline flex items-center gap-1"
                  >
                    <span>Visit Portfolio</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
              {selectedApp.linkedinUrl && (
                <div>
                  <span className="text-[#777065] block">LinkedIn:</span>
                  <a
                    href={selectedApp.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#9B7020] hover:underline flex items-center gap-1"
                  >
                    <span>View Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* Cover Letter */}
            {selectedApp.coverLetter && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                  Candidate Note / Cover Letter
                </label>
                <div className="p-4 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-xs sm:text-sm text-[#1A1816] leading-relaxed whitespace-pre-wrap">
                  {selectedApp.coverLetter}
                </div>
              </div>
            )}

            {/* Recruiter Internal Notes */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9B7020] mb-1.5 font-semibold">
                Internal Recruiter Notes & Evaluation
              </label>
              <textarea
                rows={3}
                value={appNotes}
                onChange={(e) => setAppNotes(e.target.value)}
                placeholder="Add confidential notes on interview performance, rate expectations, and technical feedback..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#E6DED2] text-xs text-[#1A1816] focus:border-[#DCC7A1] leading-relaxed"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={() => handleSaveAppNotes(selectedApp.id)}
                  className="px-4 py-1.5 rounded-lg bg-[#DCC7A1] hover:bg-[#C8AF7E] text-xs font-mono uppercase text-[#1A1816] font-bold font-semibold"
                >
                  Save Recruiter Notes
                </button>
              </div>
            </div>

            {/* Status Switcher Footer */}
            <div className="pt-4 border-t border-[#E6DED2] flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-[#777065]">Status:</span>
                <Badge
                  variant={
                    selectedApp.status === "HIRED"
                      ? "success"
                      : selectedApp.status === "SHORTLISTED"
                      ? "gold"
                      : selectedApp.status === "REJECTED"
                      ? "danger"
                      : "outline"
                  }
                >
                  {selectedApp.status}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateAppStatus(selectedApp.id, "SHORTLISTED")}
                  className="px-3.5 py-1.5 rounded-lg bg-gold/15 hover:bg-gold/25 text-[#9B7020] border border-gold/40 text-xs font-mono uppercase font-semibold"
                >
                  Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateAppStatus(selectedApp.id, "HIRED")}
                  className="px-3.5 py-1.5 rounded-lg bg-status-success/20 hover:bg-status-success/30 text-emerald-400 border border-status-success/40 text-xs font-mono uppercase font-semibold"
                >
                  Hire
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateAppStatus(selectedApp.id, "REJECTED")}
                  className="px-3.5 py-1.5 rounded-lg bg-status-danger/20 hover:bg-status-danger/30 text-rose-400 border border-status-danger/40 text-xs font-mono uppercase font-semibold"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
