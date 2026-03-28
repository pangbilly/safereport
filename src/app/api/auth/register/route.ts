import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { name, email, password, siteCode } = await req.json();

  if (!name || !email || !password || !siteCode) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const site = await prisma.site.findUnique({ where: { code: siteCode } });
  if (!site) {
    return NextResponse.json({ error: "Invalid site code. Check with your supervisor." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: "WORKER" },
  });

  await prisma.siteMember.create({
    data: { userId: user.id, siteId: site.id, role: "WORKER" },
  });

  return NextResponse.json({ success: true });
}
