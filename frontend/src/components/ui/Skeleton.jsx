import React from 'react';
import { Loader2 } from 'lucide-react';

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse rounded-lg bg-slate-800/80 ${className}`} />
);

export const Spinner = ({ size = 'md', className = '', label = 'Loading...' }) => {
  const sizeClasses = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12',
  };

  return (
    <div className={`inline-flex items-center gap-2 text-slate-400 ${className}`} role="status">
      <Loader2 className={`${sizeClasses[size] || sizeClasses.md} animate-spin text-sky-400`} />
      {label && <span className="text-xs font-mono">{label}</span>}
    </div>
  );
};

export const ApiHeaderSkeleton = () => (
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between animate-fade-in">
    <div className="space-y-2.5">
      <Skeleton className="h-3.5 w-44" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-6 w-12 rounded" />
        <Skeleton className="h-7 w-64 rounded-md" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <Skeleton className="h-5 w-80 rounded-lg" />
    </div>
    <div className="flex items-center gap-2">
      <Skeleton className="h-8 w-24 rounded-lg" />
      <Skeleton className="h-8 w-20 rounded-lg" />
      <Skeleton className="h-8 w-16 rounded-lg" />
      <Skeleton className="h-8 w-16 rounded-lg" />
    </div>
  </div>
);

export const MetricCardSkeleton = () => (
  <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-3">
    <div className="flex justify-between items-center">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-7 w-7 rounded-lg" />
    </div>
    <Skeleton className="h-7 w-28" />
    <Skeleton className="h-2.5 w-36" />
  </div>
);

export const ApiRowSkeleton = () => (
  <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-3">
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-12 rounded" />
        <Skeleton className="h-4 w-36" />
      </div>
      <Skeleton className="h-5 w-20 rounded-full" />
    </div>
    <Skeleton className="h-3.5 w-64" />
    <div className="flex justify-between items-center pt-2 border-t border-slate-800/60">
      <div className="flex gap-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-6 w-16 rounded-md" />
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-4 w-32" />
      <div className="flex gap-1.5">
        <Skeleton className="h-7 w-12 rounded-lg" />
        <Skeleton className="h-7 w-12 rounded-lg" />
        <Skeleton className="h-7 w-12 rounded-lg" />
      </div>
    </div>
    <Skeleton className="h-56 w-full rounded-lg" />
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-3">
    <div className="flex justify-between items-center pb-2 border-b border-slate-800">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-6 w-48 rounded-lg" />
    </div>
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800/50">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-48" />
        </div>
      ))}
    </div>
  </div>
);

