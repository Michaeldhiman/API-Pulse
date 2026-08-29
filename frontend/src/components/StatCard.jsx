import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'sky',
  badge,
  trend,
  onClick,
  isActive = false,
  ariaLabel,
}) => {
  const colorStyles = {
    sky: 'text-sky-400 bg-sky-500/10 border-sky-500/20 group-hover:bg-sky-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 group-hover:bg-emerald-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20 group-hover:bg-amber-500/20',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20 group-hover:bg-rose-500/20',
    slate: 'text-slate-400 bg-slate-800/60 border-slate-700/50 group-hover:bg-slate-800',
  };

  const isClickable = typeof onClick === 'function';

  return (
    <div
      role={isClickable ? 'button' : 'region'}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={ariaLabel || `${title}: ${value}`}
      aria-pressed={isClickable ? isActive : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group relative overflow-hidden rounded-xl border p-4 transition-all duration-200 select-none ${
        isActive
          ? 'border-sky-500/60 bg-sky-950/20 ring-2 ring-sky-500/40 shadow-lg shadow-sky-950/20'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80'
      } ${isClickable ? 'cursor-pointer hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase font-mono">
          {title}
        </span>
        {Icon && (
          <div className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${colorStyles[color] || colorStyles.sky}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white font-mono">{value}</span>
        {trend && (
          <span className={`text-[11px] font-semibold font-mono ${trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend > 0 ? `+${trend}%` : `${trend}%`}
          </span>
        )}
        {badge && (
          <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 border border-slate-700 font-mono">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-[11px] text-slate-400 truncate">{subtitle}</p>
      )}

      {isClickable && (
        <span className="mt-2 block text-[10px] font-medium text-slate-500 group-hover:text-sky-400 transition-colors">
          {isActive ? '✓ Active filter (click to clear)' : 'Click to filter list →'}
        </span>
      )}
    </div>
  );
};


