"use client";

import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}

export function StatCard({ icon, label, value, sub, color = "text-white" }: Props) {
  return (
    <div className="glass-card-raised p-4">
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">
          {label}
        </span>
      </div>
      <p className={`mt-2 text-2xl font-bold ${color}`}>
        {value}
        {sub && <span className="ml-1 text-sm font-normal text-zinc-600">{sub}</span>}
      </p>
    </div>
  );
}
