import React from 'react';
import { Activity, Plus, Search, RotateCcw } from 'lucide-react';
import { Button } from './Button.jsx';

export const EmptyState = ({
  icon: Icon = Activity,
  title = 'No records found',
  description = 'There are no active entries to display at the moment.',
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  isSearch = false,
  badgeText,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 sm:p-12 text-center animate-fade-in">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/90 border border-slate-700/60 text-sky-400 mb-3 shadow-inner">
        {isSearch ? <Search className="h-6 w-6 text-slate-400" aria-hidden="true" /> : <Icon className="h-6 w-6" aria-hidden="true" />}
      </div>

      {badgeText && (
        <span className="mb-2 inline-flex items-center rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 border border-slate-700">
          {badgeText}
        </span>
      )}

      <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">{title}</h3>
      <p className="mt-1.5 text-xs text-slate-400 max-w-md leading-relaxed">{description}</p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {actionLabel && onAction && (
          <Button onClick={onAction} size="sm" icon={isSearch ? RotateCcw : Plus} className="shadow-sm">
            {actionLabel}
          </Button>
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <Button onClick={onSecondaryAction} variant="outline" size="sm">
            {secondaryActionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

