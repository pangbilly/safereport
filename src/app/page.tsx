import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Zap, EyeOff, BarChart2, MapPin, Mic } from "lucide-react";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/app/report");

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-navy rounded-lg flex items-center justify-center">
            <ShieldCheck size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900">SafeReport</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
            Sign in
          </Link>
          <Link href="/register" className="text-sm bg-navy text-white px-4 py-2 rounded-lg hover:bg-navy-dark font-medium">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-orange-200">
          <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
          Built for construction sites
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-5">
          Report hazards in seconds.<br />
          <span className="text-navy">Before someone gets hurt.</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
          Near-miss reporting that workers actually use. One tap from a phone — photo, voice note, anonymous option. Safety managers see trends before they become incidents.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/register" className="bg-navy text-white px-7 py-3.5 rounded-xl font-semibold text-sm hover:bg-navy-dark transition-colors">
            Start reporting free
          </Link>
          <Link href="/login" className="bg-gray-100 text-gray-700 px-7 py-3.5 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors">
            Sign in →
          </Link>
        </div>
        <p className="text-xs text-gray-400 mt-4">
          Demo: <span className="font-mono">safety@safereport.app</span> / <span className="font-mono">safereport2026</span>
        </p>
      </section>

      {/* Feature cards */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: <Zap size={20} />,
              iconBg: "bg-yellow-50 text-yellow-600",
              title: "3-tap reporting",
              desc: "Type → Severity → Submit. Glove-friendly 48px touch targets. Works in portrait mode on any phone.",
            },
            {
              icon: <EyeOff size={20} />,
              iconBg: "bg-purple-50 text-purple-600",
              title: "Zero-blame anonymous",
              desc: "Toggle anonymous before submitting. No name attached. Workers report more when they feel safe to.",
            },
            {
              icon: <Mic size={20} />,
              iconBg: "bg-blue-50 text-blue-600",
              title: "Photo + voice notes",
              desc: "Capture evidence on the spot. Camera opens instantly on mobile. Voice note for hands-free detail.",
            },
            {
              icon: <BarChart2 size={20} />,
              iconBg: "bg-green-50 text-green-600",
              title: "Trend dashboard",
              desc: "Weekly trend charts, category breakdown, severity split. Spot patterns before they become statistics.",
            },
            {
              icon: <MapPin size={20} />,
              iconBg: "bg-red-50 text-red-600",
              title: "Zone heatmap",
              desc: "See which areas of your site generate the most hazards. Colour-coded intensity at a glance.",
            },
            {
              icon: <ShieldCheck size={20} />,
              iconBg: "bg-navy/10 text-navy",
              title: "4-role workflow",
              desc: "Workers report. Supervisors review. Safety managers analyse. Admins manage sites and access codes.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3 ${f.iconBg}`}>
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <section className="bg-navy">
        <div className="max-w-4xl mx-auto px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to go?</h2>
          <p className="text-white/60 text-sm mb-6">Get your site set up in under 5 minutes.</p>
          <Link href="/register" className="inline-block bg-white text-navy px-7 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
            Create account →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-6 py-6 text-center text-xs text-gray-400 border-t border-gray-100">
        SafeReport — Construction safety reporting tool
      </footer>
    </div>
  );
}
