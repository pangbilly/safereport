import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const role = (session.user as { role?: string })?.role || "WORKER";

  const report = await prisma.hazardReport.findUnique({
    where: { id: params.id },
    include: {
      site: { select: { name: true, code: true } },
      reportedBy: { select: { name: true, email: true } },
      reviewedBy: { select: { name: true } },
      actionLogs: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canSeeAll = ["SUPERVISOR", "SAFETY_MANAGER", "ADMIN"].includes(role);
  if (!canSeeAll && report.reportedById !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Convert Bytes to base64 for photo/voice
  const result = {
    ...report,
    reportedBy: report.anonymous ? null : report.reportedBy,
    photoData: report.photoData
      ? `data:image/jpeg;base64,${Buffer.from(report.photoData).toString("base64")}`
      : null,
    voiceNoteData: report.voiceNoteData
      ? `data:audio/webm;base64,${Buffer.from(report.voiceNoteData).toString("base64")}`
      : null,
  };

  return NextResponse.json(result);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id!;
  const role = (session.user as { role?: string })?.role || "WORKER";

  if (!["SUPERVISOR", "SAFETY_MANAGER", "ADMIN"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const report = await prisma.hazardReport.findUnique({ where: { id: params.id } });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { status, actionTaken, note } = await req.json();

  const updated = await prisma.hazardReport.update({
    where: { id: params.id },
    data: {
      ...(status && { status }),
      ...(actionTaken !== undefined && { actionTaken }),
      ...(status === "closed" && { closedAt: new Date() }),
      reviewedById: userId,
    },
  });

  if (status && status !== report.status) {
    await prisma.actionLog.create({
      data: {
        reportId: params.id,
        userId,
        fromStatus: report.status,
        toStatus: status,
        note: note || null,
      },
    });
  }

  return NextResponse.json(updated);
}
