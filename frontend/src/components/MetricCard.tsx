import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  trend?: string;
  accentColor?: 'sky' | 'emerald' | 'amber' | 'indigo';
  delay?: number;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  trend,
  accentColor = 'sky',
  delay = 0,
}) => {
  const colorMap = {
    sky: {
      bg: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      glow: 'group-hover:border-sky-500/40',
      valueColor: 'text-white',
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glow: 'group-hover:border-emerald-500/40',
      valueColor: 'text-emerald-300',
    },
    amber: {
      bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      glow: 'group-hover:border-amber-500/40',
      valueColor: 'text-amber-300',
    },
    indigo: {
      bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      glow: 'group-hover:border-indigo-500/40',
      valueColor: 'text-indigo-300',
    },
  };

  const currentTheme = colorMap[accentColor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`group relative overflow-hidden rounded-2xl bg-[#0f1623] border border-slate-800/80 p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glow ${currentTheme.glow}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-3xl font-extrabold tracking-tight ${currentTheme.valueColor}`}>
              {value}
            </h3>
            {trend && (
              <span className="text-xs font-medium text-emerald-400">
                {trend}
              </span>
            )}
          </div>
        </div>
        <div className={`rounded-xl border p-2.5 ${currentTheme.bg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {subtext && (
        <p className="mt-3 text-xs text-slate-400/90 font-medium">
          {subtext}
        </p>
      )}
    </motion.div>
  );
};
