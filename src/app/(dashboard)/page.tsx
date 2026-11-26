import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  MessageSquareText,
  Briefcase,
  Layers,
  Cpu,
  ArrowUpRight,
  Users,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatTimeAgo } from "@/lib/utils";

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
      dotColor: "bg-[#F15A3B]",
      iconClass: "text-[#F15A3B] bg-[#FCEAE2] border-[#F15A3B]/25",
    },
    {
      title: "Active Jobs & Gigs",
      value: jobsCount,
      subValue: `${applicationsCount} candidate submissions`,
      icon: Briefcase,
      href: "/jobs",
      dotColor: "bg-[#3154D9]",
      iconClass: "text-[#3154D9] bg-[#EAF0F8] border-[#3154D9]/25",
    },
    {
      title: "Live Engineering Services",
      value: servicesCount,
      subValue: "Production capabilities active",
      icon: Layers,
      href: "/services",
      dotColor: "bg-emerald-600",
      iconClass: "text-emerald-700 bg-[#EAF0E8] border-emerald-600/25",
    },
    {
      title: "Ecosystem & Ventures",
      value: ecosystemCount,
      subValue: "Internal engines & cloud nodes",
      icon: Cpu,
      href: "/ecosystem",
      dotColor: "bg-[#171817]",
      iconClass: "text-[#171817] bg-[#EAE9E4] border-[#171817]/15",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Studio Ink Hero Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-2xl bg-[#171817] text-[#F2EFE7] border border-[#171817] relative overflow-hidden">
        <div className="space-y-2.5 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222322] border border-[#F2EFE7]/15 text-[#F2EFE7] text-[11px] font-mono uppercase font-semibold tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F15A3B] animate-pulse" />
            <span>Studio Live Control Node</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F2EFE7] tracking-tight leading-[1.08]">
            {companyProfile?.companyName || "ClownBros"}{" "}
            <span className="font-serif italic font-normal text-[#F15A3B]">
              Operating System
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9B93] max-w-2xl leading-relaxed">
            {companyProfile?.tagline || "Creative Engineering Studio"} — Direct dynamic content sync across production web nodes.
          </p>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="flex flex-wrap items-center gap-2.5 z-10">
          <Link
            href="/services"
            className="px-4 py-2.5 rounded-full bg-[#222322] hover:bg-[#F2EFE7] border border-[#F2EFE7]/20 text-xs font-display font-medium text-[#F2EFE7] hover:text-[#171817] transition-all flex items-center gap-2"
          >
            <Layers className="w-3.5 h-3.5 text-[#F15A3B]" />
            <span>Manage Services</span>
          </Link>
          <Link
            href="/jobs"
            className="px-4 py-2.5 rounded-full bg-[#222322] hover:bg-[#F2EFE7] border border-[#F2EFE7]/20 text-xs font-display font-medium text-[#F2EFE7] hover:text-[#171817] transition-all flex items-center gap-2"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#3154D9]" />
            <span>Post Job</span>
          </Link>
          <Link
            href="/settings"
            className="btn-studio-accent !py-2.5 !px-5 !text-xs font-mono uppercase tracking-wider"
          >
            <span>Master Settings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Announcement Pill Banner if active */}
      {companyProfile?.announcementActive && companyProfile?.announcementText && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FCEAE2] border border-[#F15A3B]/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F15A3B] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F15A3B]"></span>
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#171817]">
              {companyProfile.announcementText}
            </span>
          </div>
          <Link
            href="/settings"
            className="text-xs font-mono text-[#D13F20] hover:text-[#171817] link-editorial uppercase tracking-wider shrink-0 font-semibold"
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
              className="group p-5 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] hover:border-[#171817] transition-all duration-200 shadow-card hover:shadow-cardHover flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className={`p-2.5 rounded-xl border transition-colors ${kpi.iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#6B6A65] group-hover:text-[#F15A3B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="mt-5">
                <div className="text-3xl sm:text-4xl font-display font-semibold text-[#171817] tracking-tight">
                  {kpi.value}
                </div>
                <div className="text-xs font-display font-medium text-[#171817] mt-1">
                  {kpi.title}
                </div>
                <div className="text-[11px] font-mono text-[#6B6A65] mt-1.5 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${kpi.dotColor}`} />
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
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#171817]/[0.13] mb-4">
              <div className="flex items-center gap-2.5">
                <MessageSquareText className="w-4 h-4 text-[#F15A3B]" />
                <h3 className="font-display text-base font-semibold text-[#171817]">
                  Latest Inquiries & Leads
                </h3>
              </div>
              <Link
                href="/inquiries"
                className="text-xs font-mono text-[#F15A3B] hover:text-[#171817] flex items-center gap-1 uppercase tracking-wider font-semibold transition-colors"
              >
                <span>View Inbox</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B6A65] font-mono">
                No inquiries recorded in database.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentInquiries.map((inq) => (
                  <Link
                    key={inq.id}
                    href="/inquiries"
                    className="p-3 rounded-xl bg-[#F2EFE7]/60 hover:bg-[#EAE9E4] border border-[#171817]/[0.08] hover:border-[#171817]/30 transition-all flex items-center justify-between"
                  >
                    <div className="min-w-0 flex-1 mr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-display font-semibold text-[#171817] truncate">
                          {inq.name}
                        </span>
                        {inq.company && (
                          <span className="text-[11px] text-[#6B6A65] truncate">
                            • {inq.company}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6B6A65] truncate mt-0.5">
                        {inq.serviceNeeded || inq.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          inq.status === "NEW"
                            ? "orange"
                            : inq.status === "CONTACTED"
                            ? "success"
                            : inq.status === "IN_REVIEW"
                            ? "warning"
                            : "outline"
                        }
                      >
                        {inq.status}
                      </Badge>
                      <span className="text-[10px] font-mono text-[#6B6A65] hidden sm:inline">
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
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#171817]/[0.13] mb-4">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#3154D9]" />
                <h3 className="font-display text-base font-semibold text-[#171817]">
                  Recent Job Applications
                </h3>
              </div>
              <Link
                href="/jobs"
                className="text-xs font-mono text-[#3154D9] hover:text-[#171817] flex items-center gap-1 uppercase tracking-wider font-semibold transition-colors"
              >
                <span>Pipeline</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B6A65] font-mono">
                No candidate applications received yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href="/jobs"
                    className="p-3 rounded-xl bg-[#F2EFE7]/60 hover:bg-[#EAE9E4] border border-[#171817]/[0.08] hover:border-[#171817]/30 transition-all flex items-center justify-between"
                  >
                    <div className="min-w-0 flex-1 mr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-display font-semibold text-[#171817] truncate">
                          {app.applicantName}
                        </span>
                        <span className="text-[11px] text-[#6B6A65] truncate">
                          for {app.Job?.title || app.job?.title || "Position"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B6A65] truncate mt-0.5">
                        {app.applicantEmail}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          app.status === "HIRED"
                            ? "success"
                            : app.status === "SHORTLISTED"
                            ? "cobalt"
                            : app.status === "REJECTED"
                            ? "danger"
                            : "outline"
                        }
                      >
                        {app.status}
                      </Badge>
                      <span className="text-[10px] font-mono text-[#6B6A65] hidden sm:inline">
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
