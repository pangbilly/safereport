import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SitesClient from "@/components/sites/SitesClient";

export default async function SitesPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string })?.role || "WORKER";

  if (role !== "ADMIN") redirect("/app/report");

  const sites = await prisma.site.findMany({
    include: {
      _count: { select: { members: true, hazardReports: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Site Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage construction sites and access codes</p>
      </div>
      <SitesClient initialSites={sites} />
    </div>
  );
}
