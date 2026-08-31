import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  MessageSquareText,
  Briefcase,
  Layers,
  Cpu,
  ArrowUpRight,
  Sparkles,
  Users,
  Clock,
  CheckCircle2,
  Database,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatTimeAgo } from "@/lib/utils";

export const revalidate = 5;

export default async function OverviewPage() {
  let inquiriesCount = 0;
  let newInquiriesCount = 0;
  let jobsCount = 0;
  let applicationsCount = 0;
  let servicesCount = 0;
  let ecosystemCount = 0;
  let recentInquiries: any[] = [];
  let recentApplications: any[] = [];
  let companyProfile: any = null;

  try {
    const [
      inqTotal,
      inqNew,
      jobTotal,
      appTotal,
      srvTotal,
      ecoTotal,
      latestInquiries,
      latestApps,
      profile,
    ] = await Promise.all([
      prisma.inquiry.count(),
      prisma.inquiry.count({ where: { status: "NEW" } }),
      prisma.job.count({ where: { isActive: true } }),
      prisma.jobApplication.count(),
      prisma.service.count({ where: { isActive: true } }),
      prisma.ecosystemItem.count({ where: { isActive: true } }),
      prisma.inquiry.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
      prisma.jobApplication.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          Job: { select: { title: true } },
        },
      }),
      prisma.companyProfile.findFirst(),
    ]);

    inquiriesCount = inqTotal;
    newInquiriesCount = inqNew;
    jobsCount = jobTotal;
    applicationsCount = appTotal;
    servicesCount = srvTotal;
    ecosystemCount = ecoTotal;
    recentInquiries = latestInquiries;
    recentApplications = latestApps;
    companyProfile = profile;
  } catch (error) {
    console.error("Overview data fetch error:", error);
  }

  const kpis = [
    {
      title: "Client Leads / Inquiries",
      value: inquiriesCount,
      subValue: `${newInquiriesCount} requiring review`,
      icon: MessageSquareText,
      href: "/inquiries",
      accent: "gold",
    },
    {
      title: "Active Jobs & Gigs",
      value: jobsCount,
      subValue: `${applicationsCount} candidate submissions`,
      icon: Briefcase,
      href: "/jobs",
      accent: "emerald",
    },
    {
      title: "Live Engineering Services",
      value: servicesCount,
      subValue: "Production capabilities active",
      icon: Layers,
      href: "/services",
      accent: "sky",
    },
    {
      title: "Ecosystem & Ventures",
      value: ecosystemCount,
      subValue: "Internal engines & cloud nodes",
      icon: Cpu,
      href: "/ecosystem",
      accent: "amber",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#E6DED2] shadow-sm relative overflow-hidden">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D49B34]/15 border border-[#D49B34]/30 text-[#9B7020] text-xs font-mono uppercase font-bold tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Studio Live Control Node</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1816] tracking-tight">
            {companyProfile?.companyName || "ClownBros"} Operating System
          </h1>
          <p className="text-xs sm:text-sm text-[#5B5B5B] max-w-2xl leading-relaxed">
            {companyProfile?.tagline || "Modern Engineering & Technology Studio"} — Direct dynamic content sync across production web nodes.
          </p>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <Link
            href="/services"
            className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EEE5] border border-[#E6DED2] hover:border-[#DCC7A1] text-xs text-[#1A1816] font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <Layers className="w-4 h-4 text-[#9B7020]" />
            <span>Manage Services</span>
          </Link>
          <Link
            href="/jobs"
            className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EEE5] border border-[#E6DED2] hover:border-[#DCC7A1] text-xs text-[#1A1816] font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <Briefcase className="w-4 h-4 text-[#9B7020]" />
            <span>Post Job</span>
          </Link>
          <Link
            href="/settings"
            className="px-4 py-2.5 rounded-xl bg-[#DCC7A1] hover:bg-[#C8AF7E] text-[#1A1816] font-bold text-xs transition-all flex items-center gap-2 shadow-sm font-mono uppercase tracking-wider"
          >
            <span>Master Settings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Announcement Pill Banner if active */}
      {companyProfile?.announcementActive && companyProfile?.announcementText && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#7D5A18]">
              {companyProfile.announcementText}
            </span>
          </div>
          <Link
            href="/settings"
            className="text-xs font-mono text-[#9B7020] hover:text-[#7D5A18] underline uppercase tracking-wider shrink-0"
          >
            Edit Banner
          </Link>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.title}
              href={kpi.href}
              className="group p-5 rounded-xl bg-surface border border-border hover:border-[#DCC7A1] transition-all duration-200 shadow-card hover:shadow-luxury flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="p-2.5 rounded-lg bg-surface-muted border border-border group-hover:border-[#DCC7A1] transition-colors">
                  <Icon className="w-5 h-5 text-[#9B7020]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#777065] group-hover:text-[#9B7020] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="mt-4">
                <div className="text-2xl sm:text-3xl font-serif font-semibold text-text-primary">
                  {kpi.value}
                </div>
                <div className="text-xs font-medium text-text-primary mt-1">
                  {kpi.title}
                </div>
                <div className="text-[11px] font-mono text-[#555048] mt-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
                  <span>{kpi.subValue}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Inquiries & Recent Candidate Applications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Inquiries Box */}
        <div className="p-6 rounded-xl bg-surface border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <div className="flex items-center gap-2.5">
                <MessageSquareText className="w-4 h-4 text-[#9B7020]" />
                <h3 className="font-serif text-base font-semibold text-text-primary">
                  Latest Inquiries & Leads
                </h3>
              </div>
              <Link
                href="/inquiries"
                className="text-xs font-mono text-[#9B7020] hover:text-[#7D5A18] flex items-center gap-1 uppercase tracking-wider"
              >
                <span>View Inbox</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#777065] font-mono">
                No inquiries recorded in database.
              </div>
            ) : (
              <div className="space-y-3">
                {recentInquiries.map((inq) => (
                  <Link
                    key={inq.id}
                    href="/inquiries"
                    className="p-3 rounded-lg bg-surface-muted hover:bg-surface-hover border border-border hover:border-[#DCC7A1] transition-all flex items-center justify-between block"
                  >
                    <div className="min-w-0 flex-1 mr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text-primary truncate">
                          {inq.name}
                        </span>
                        {inq.company && (
                          <span className="text-[11px] text-[#777065] truncate">
                            • {inq.company}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#555048] truncate mt-0.5">
                        {inq.serviceNeeded || inq.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          inq.status === "NEW"
                            ? "gold"
                            : inq.status === "CONTACTED"
                            ? "success"
                            : inq.status === "IN_REVIEW"
                            ? "warning"
                            : "outline"
                        }
                      >
                        {inq.status}
                      </Badge>
                      <span className="text-[10px] font-mono text-[#777065] hidden sm:inline">
                        {formatTimeAgo(inq.createdAt)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Candidate Applications */}
        <div className="p-6 rounded-xl bg-surface border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#9B7020]" />
                <h3 className="font-serif text-base font-semibold text-text-primary">
                  Recent Job Applications
                </h3>
              </div>
              <Link
                href="/jobs"
                className="text-xs font-mono text-[#9B7020] hover:text-[#7D5A18] flex items-center gap-1 uppercase tracking-wider"
              >
                <span>Pipeline</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#777065] font-mono">
                No candidate applications received yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href="/jobs"
                    className="p-3 rounded-lg bg-surface-muted hover:bg-surface-hover border border-border hover:border-[#DCC7A1] transition-all flex items-center justify-between block"
                  >
                    <div className="min-w-0 flex-1 mr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text-primary truncate">
                          {app.applicantName}
                        </span>
                        <span className="text-[11px] text-[#777065] truncate">
                          for {app.Job?.title || app.job?.title || "Position"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555048] truncate mt-0.5">
                        {app.applicantEmail}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          app.status === "HIRED"
                            ? "success"
                            : app.status === "SHORTLISTED"
                            ? "gold"
                            : app.status === "REJECTED"
                            ? "danger"
                            : "outline"
                        }
                      >
                        {app.status}
                      </Badge>
                      <span className="text-[10px] font-mono text-[#777065] hidden sm:inline">
                        {formatTimeAgo(app.createdAt)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
