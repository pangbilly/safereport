import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const role = (session.user as { role?: string })?.role || "WORKER";
  const { searchParams } = new URL(req.url);

  const siteId = searchParams.get("siteId");
  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const severity = searchParams.get("severity");
  const status = searchParams.get("status");
  const zone = searchParams.get("zone");
  const search = searchParams.get("search");

  // Workers only see their own reports; supervisors+ see all site reports
  const canSeeAll = ["SUPERVISOR", "SAFETY_MANAGER", "ADMIN"].includes(role);

  // Get accessible site IDs
  const memberships = await prisma.siteMember.findMany({ where: { userId } });
  const accessibleSiteIds = memberships.map((m) => m.siteId);

  const where: Record<string, unknown> = {
    siteId: siteId && accessibleSiteIds.includes(siteId) ? siteId : { in: accessibleSiteIds },
    ...(type && { type }),
    ...(category && { category }),
    ...(severity && { severity }),
    ...(status && { status }),
    ...(zone && { zone }),
    ...(search && {
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
      ],
    }),
    ...(!canSeeAll && { reportedById: userId }),
  };

  const reports = await prisma.hazardReport.findMany({
    where,
    include: {
      site: { select: { name: true, code: true } },
      reportedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  // Mask anonymous reports
  const masked = reports.map((r) => ({
    ...r,
    reportedBy: r.anonymous ? null : r.reportedBy,
    photoData: r.photoData ? true : false,
    voiceNoteData: r.voiceNoteData ? true : false,
  }));

  return NextResponse.json(masked);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const body = await req.json();
  const { siteId, type, category, severity, title, description, zone, locationDetail, anonymous, photoData, voiceNoteData } = body;

  if (!siteId || !type || !severity || !title) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Verify user belongs to site
  const member = await prisma.siteMember.findUnique({ where: { userId_siteId: { userId, siteId } } });
  if (!member) return NextResponse.json({ error: "Not a member of this site" }, { status: 403 });

  // Convert base64 to Buffer if present
  let photoBuffer: Buffer | undefined;
  let voiceBuffer: Buffer | undefined;
  if (photoData && typeof photoData === "string") {
    const base64 = photoData.split(",")[1] || photoData;
    photoBuffer = Buffer.from(base64, "base64");
  }
  if (voiceNoteData && typeof voiceNoteData === "string") {
    const base64 = voiceNoteData.split(",")[1] || voiceNoteData;
    voiceBuffer = Buffer.from(base64, "base64");
  }

  const report = await prisma.hazardReport.create({
    data: {
      siteId,
      reportedById: anonymous ? null : userId,
      type,
      category: category || "other",
      severity,
      title,
      description: description || null,
      zone: zone || null,
      locationDetail: locationDetail || null,
      anonymous: anonymous || false,
      photoData: photoBuffer,
      voiceNoteData: voiceBuffer,
    },
  });

  return NextResponse.json(report, { status: 201 });
}
