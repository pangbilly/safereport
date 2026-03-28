import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string })?.role || "WORKER";
  const userId = (session?.user as { id?: string })?.id!;

  if (!["SAFETY_MANAGER", "ADMIN"].includes(role)) {
    redirect("/app/report");
  }

  const memberships = await prisma.siteMember.findMany({
    where: { userId },
    include: { site: { select: { id: true, name: true, code: true, zones: true } } },
  });

  const sites = memberships.map((m) => ({
    ...m.site,
    zones: JSON.parse(m.site.zones) as string[],
  }));

  return (
    <div className="px-4 py-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Safety Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Hazard trends and site analytics</p>
      </div>
      <DashboardClient sites={sites} />
    </div>
  );
}
