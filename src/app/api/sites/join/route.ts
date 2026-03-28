import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const { siteCode } = await req.json();

  const site = await prisma.site.findUnique({ where: { code: siteCode?.toUpperCase() } });
  if (!site) return NextResponse.json({ error: "Invalid site code" }, { status: 400 });

  const existing = await prisma.siteMember.findUnique({ where: { userId_siteId: { userId, siteId: site.id } } });
  if (existing) return NextResponse.json({ error: "Already a member of this site" }, { status: 400 });

  await prisma.siteMember.create({ data: { userId, siteId: site.id, role: "WORKER" } });

  return NextResponse.json({ success: true, siteName: site.name });
}
