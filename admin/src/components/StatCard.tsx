import type { ReactNode } from "react";

type StatCardProps = {
  title: string;
  value: ReactNode;
  subtitle?: string;
};

export const StatCard = ({ title, value, subtitle }: StatCardProps) => (
  <div className="card">
    <p className="text-sm uppercase tracking-[0.3em] text-brand.rose">{title}</p>
    <div className="mt-4 text-3xl font-semibold text-brand.ink">{value}</div>
    {subtitle && <p className="mt-2 text-sm text-brand.ink/60">{subtitle}</p>}
  </div>
);
