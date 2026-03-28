"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { CATEGORY_CONFIG } from "@/lib/utils";

interface Props {
  data: { name: string; count: number }[];
}

const COLORS = ["#1F4E79", "#2E75B6", "#5b93d1", "#8ab4e8", "#b8d0f0", "#dc2626", "#f97316", "#f59e0b", "#22c55e", "#6366f1"];

export default function CategoryChart({ data }: Props) {
  if (!data || data.length === 0) return <div className="text-center py-8 text-gray-400 text-sm">No data</div>;

  const formatted = data
    .map((d, i) => ({
      name: CATEGORY_CONFIG[d.name as keyof typeof CATEGORY_CONFIG]?.label || d.name,
      count: d.count,
      color: COLORS[i % COLORS.length],
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={formatted} layout="vertical" margin={{ top: 0, right: 20, left: 80, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
        <Tooltip />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {formatted.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
