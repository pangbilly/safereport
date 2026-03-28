import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const role = (session.user as { role?: string })?.role || "WORKER";

  if (!["SAFETY_MANAGER", "ADMIN"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get("siteId");

  const memberships = await prisma.siteMember.findMany({ where: { userId } });
  const accessibleSiteIds = memberships.map((m) => m.siteId);

  const siteFilter = siteId && accessibleSiteIds.includes(siteId)
    ? { siteId }
    : { siteId: { in: accessibleSiteIds } };

  const [total, open, byCategory, bySeverity, byZone, byStatus, closed] = await Promise.all([
    prisma.hazardReport.count({ where: siteFilter }),
    prisma.hazardReport.count({ where: { ...siteFilter, status: "open" } }),
    prisma.hazardReport.groupBy({ by: ["category"], where: siteFilter, _count: { id: true } }),
    prisma.hazardReport.groupBy({ by: ["severity"], where: siteFilter, _count: { id: true } }),
    prisma.hazardReport.groupBy({ by: ["zone"], where: { ...siteFilter, zone: { not: null } }, _count: { id: true } }),
    prisma.hazardReport.groupBy({ by: ["status"], where: siteFilter, _count: { id: true } }),
    prisma.hazardReport.findMany({
      where: { ...siteFilter, closedAt: { not: null } },
      select: { createdAt: true, closedAt: true },
    }),
  ]);

  // Weekly trend — last 12 weeks
  const now = new Date();
  const twelveWeeksAgo = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000);
  const recentReports = await prisma.hazardReport.findMany({
    where: { ...siteFilter, createdAt: { gte: twelveWeeksAgo } },
    select: { createdAt: true, severity: true },
    orderBy: { createdAt: "asc" },
  });

  // Bucket into weeks
  const weekMap: Record<string, { week: string; total: number; critical: number; high: number; medium: number; low: number }> = {};
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const label = d.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
    weekMap[label] = { week: label, total: 0, critical: 0, high: 0, medium: 0, low: 0 };
  }

  const weekLabels = Object.keys(weekMap);
  recentReports.forEach((r) => {
    const d = new Date(r.createdAt);
    // Find which week label this belongs to
    const diffMs = now.getTime() - d.getTime();
    const diffWeeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
    const weekIndex = 11 - diffWeeks;
    if (weekIndex >= 0 && weekIndex < 12) {
      const label = weekLabels[weekIndex];
      if (weekMap[label]) {
        weekMap[label].total++;
        const sev = r.severity as "critical" | "high" | "medium" | "low";
        if (sev in weekMap[label]) weekMap[label][sev]++;
      }
    }
  });

  // Avg days to close
  const avgClose = closed.length > 0
    ? closed.reduce((sum, r) => {
        const ms = new Date(r.closedAt!).getTime() - new Date(r.createdAt).getTime();
        return sum + ms / (1000 * 60 * 60 * 24);
      }, 0) / closed.length
    : 0;

  // Reports this week vs last week
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const [thisWeek, lastWeek] = await Promise.all([
    prisma.hazardReport.count({ where: { ...siteFilter, createdAt: { gte: oneWeekAgo } } }),
    prisma.hazardReport.count({ where: { ...siteFilter, createdAt: { gte: twoWeeksAgo, lt: oneWeekAgo } } }),
  ]);

  return NextResponse.json({
    total,
    open,
    avgDaysToClose: Math.round(avgClose * 10) / 10,
    thisWeek,
    lastWeek,
    byCategory: byCategory.map((c) => ({ name: c.category, count: c._count.id })),
    bySeverity: bySeverity.map((s) => ({ name: s.severity, count: s._count.id })),
    byZone: byZone.map((z) => ({ zone: z.zone, count: z._count.id })),
    byStatus: byStatus.map((s) => ({ name: s.status, count: s._count.id })),
    weeklyTrend: Object.values(weekMap),
  });
}
