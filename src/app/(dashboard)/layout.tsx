import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Shell } from "@/components/layout/Shell";

export const revalidate = 5;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  let unreadCount = 0;
  let activeJobsCount = 0;

  try {
    const [inquiries, jobs] = await Promise.all([
      prisma.inquiry.count({ where: { status: "NEW" } }),
      prisma.job.count({ where: { isActive: true } }),
    ]);
    unreadCount = inquiries;
    activeJobsCount = jobs;
  } catch (error) {
    console.error("Dashboard layout count error:", error);
  }

  return (
    <Shell
      user={user}
      unreadInquiriesCount={unreadCount}
      activeJobsCount={activeJobsCount}
    >
      {children}
    </Shell>
  );
}
