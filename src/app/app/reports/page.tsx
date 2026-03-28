import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReportsList from "@/components/reports/ReportsList";

export default async function ReportsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id!;
  const role = (session?.user as { role?: string })?.role || "WORKER";

  const memberships = await prisma.siteMember.findMany({
    where: { userId },
    include: { site: { select: { id: true, name: true, code: true } } },
  });
  const sites = memberships.map((m) => m.site);

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">
          {["SUPERVISOR", "SAFETY_MANAGER", "ADMIN"].includes(role) ? "All Reports" : "My Reports"}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Hazard and near-miss reports</p>
      </div>
      <ReportsList sites={sites} role={role} />
    </div>
  );
}
