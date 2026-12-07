'use client';

import { ReactNode } from 'react';

interface StatsCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  trend?: number | null;
  iconBg: string;
}

export function StatsCard({ icon, label, value, trend, iconBg }: StatsCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-text-secondary mb-2">{label}</p>
          <p className="text-3xl font-bold text-text mb-1">{value}</p>
          {typeof trend === 'number' && (
            <p className={`text-xs ${trend > 0 ? 'text-text-success' : trend < 0 ? 'text-text-negative' : 'text-text-secondary'}`}>
              {trend.toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' })} em relação a ontem
            </p>
          )}
          {trend === null && <p className="text-xs text-text-secondary">Sem movimento ontem para comparar</p>}
        </div>
        <div className={`${iconBg} rounded-full p-3 flex items-center justify-center`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
