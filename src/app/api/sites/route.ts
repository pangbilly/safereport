import { NextRequest, NextResponse } from "next/server";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const role = (session.user as { role?: string })?.role || "WORKER";

  if (role === "ADMIN") {
    const sites = await prisma.site.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(sites);
  }

  const memberships = await prisma.siteMember.findMany({
    where: { userId },
    include: { site: true },
  });
  return NextResponse.json(memberships.map((m) => m.site));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = (session.user as { role?: string })?.role || "WORKER";
  if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { name, code, address, client, contractor, zones } = await req.json();

  if (!name || !code) return NextResponse.json({ error: "Name and code required" }, { status: 400 });

  const existing = await prisma.site.findUnique({ where: { code } });
  if (existing) return NextResponse.json({ error: "Site code already in use" }, { status: 400 });

  const zonesArr = Array.isArray(zones) ? zones : (zones || "").split(",").map((z: string) => z.trim()).filter(Boolean);

  const site = await prisma.site.create({
    data: { name, code: code.toUpperCase(), address, client, contractor, zones: JSON.stringify(zonesArr) },
  });

  return NextResponse.json(site, { status: 201 });
}
