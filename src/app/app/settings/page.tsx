import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SettingsClient from "@/components/SettingsClient";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; name?: string; email?: string; role?: string };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your profile and preferences</p>
      </div>
      <SettingsClient user={{ name: user.name || "", email: user.email || "", role: user.role || "" }} />
    </div>
  );
}
