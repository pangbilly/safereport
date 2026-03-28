"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Props {
  data: { week: string; total: number; critical: number; high: number; medium: number; low: number }[];
}

export default function TrendChart({ data }: Props) {
  if (!data || data.length === 0) return <div className="text-center py-8 text-gray-400 text-sm">No data</div>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="week" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Line type="monotone" dataKey="total" stroke="#1F4E79" strokeWidth={2} dot={false} name="Total" />
        <Line type="monotone" dataKey="critical" stroke="#dc2626" strokeWidth={1.5} dot={false} name="Critical" strokeDasharray="3 3" />
        <Line type="monotone" dataKey="high" stroke="#f97316" strokeWidth={1.5} dot={false} name="High" />
      </LineChart>
    </ResponsiveContainer>
  );
}
