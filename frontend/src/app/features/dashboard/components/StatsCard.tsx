'use client';

import { ReactNode } from 'react';

interface StatsCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  trend?: string;
  iconBg: string;
}

export function StatsCard({ icon, label, value, trend, iconBg }: StatsCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-text-secondary mb-2">{label}</p>
          <p className="text-3xl font-bold text-text mb-1">{value}</p>
          {trend && (
            <p className="text-sm text-text-success flex items-center gap-1">
              <span>↑</span>
              <span>{trend}</span>
            </p>
          )}
        </div>
        <div className={`${iconBg} rounded-full p-3 flex items-center justify-center`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
