import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, PauseCircle, HelpCircle } from 'lucide-react';

export const StatusBadge = ({ status, size = 'md', showLabel = true, className = '', title }) => {
  const normalized = (status || 'PENDING').toUpperCase();

  const configs = {
    UP: {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      dot: 'bg-emerald-400',
      pulse: 'bg-emerald-400',
      icon: CheckCircle2,
      glyph: '●',
      label: 'Operational',
      description: 'Endpoint responding normally with expected status codes',
    },
    DEGRADED: {
      bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      dot: 'bg-amber-400',
      pulse: 'bg-amber-400',
      icon: AlertTriangle,
      glyph: '▲',
      label: 'Degraded',
      description: 'Latency exceeds degraded threshold (>1500ms)',
    },
    DOWN: {
      bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      dot: 'bg-rose-400',
      pulse: 'bg-rose-400',
      icon: XCircle,
      glyph: '✕',
      label: 'Outage',
      description: 'Health check failed or connection timed out',
    },
    PAUSED: {
      bg: 'bg-slate-500/10 text-slate-400 border-slate-700/50',
      dot: 'bg-slate-500',
      pulse: '',
      icon: PauseCircle,
      glyph: '⏸',
      label: 'Paused',
      description: 'Automated monitoring currently paused by user',
    },
    PENDING: {
      bg: 'bg-slate-500/10 text-slate-400 border-slate-700/50',
      dot: 'bg-slate-400',
      pulse: '',
      icon: HelpCircle,
      glyph: '?',
      label: 'Pending',
      description: 'Queued for initial monitoring health check',
    },
  };

  const config = configs[normalized] || configs.PENDING;
  const Icon = config.icon;

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px] gap-1',
    sm: 'px-2 py-0.5 text-[11px] gap-1.5',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const iconSizes = {
    xs: 'h-2.5 w-2.5',
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  return (
    <span
      role="status"
      title={title || config.description}
      aria-label={`Status: ${config.label} - ${config.description}`}
      className={`inline-flex items-center font-medium tracking-tight rounded-full border shadow-sm select-none ${config.bg} ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      <span className="relative flex items-center justify-center shrink-0">
        {config.pulse ? (
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${config.pulse}`} />
            <span className={`relative inline-flex h-2 w-2 rounded-full ${config.dot}`} />
          </span>
        ) : (
          <Icon className={`${iconSizes[size] || iconSizes.md} shrink-0`} aria-hidden="true" />
        )}
      </span>
      {showLabel && (
        <span className="flex items-center gap-1 font-semibold">
          <span>{config.label}</span>
        </span>
      )}
    </span>
  );
};


