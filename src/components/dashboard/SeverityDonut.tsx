"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Props {
  data: { name: string; count: number }[];
}

const SEV_COLORS: Record<string, string> = {
  critical: "#dc2626",
  high: "#f97316",
  medium: "#f59e0b",
  low: "#22c55e",
};

export default function SeverityDonut({ data }: Props) {
  if (!data || data.length === 0) return <div className="text-center py-8 text-gray-400 text-sm">No data</div>;

  const formatted = data.map((d) => ({
    name: d.name.charAt(0).toUpperCase() + d.name.slice(1),
    value: d.count,
    color: SEV_COLORS[d.name] || "#9ca3af",
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={formatted} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
          {formatted.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value, name) => [`${value} reports`, name]} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
