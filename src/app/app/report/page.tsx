import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReportForm from "@/components/reports/ReportForm";

export default async function ReportPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;

  const memberships = await prisma.siteMember.findMany({
    where: { userId },
    include: { site: true },
  });

  const sites = memberships.map((m) => ({
    id: m.site.id,
    name: m.site.name,
    code: m.site.code,
    zones: JSON.parse(m.site.zones) as string[],
  }));

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Report a Hazard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Quick, confidential, takes less than a minute</p>
      </div>
      <ReportForm sites={sites} />
    </div>
  );
}
