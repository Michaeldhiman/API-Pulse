import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { metricsService } from '../services/metricsService.js';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { MetricCardSkeleton } from '../components/ui/Skeleton.jsx';
import { useToastStore } from '../stores/toastStore.js';
import { useApiStore } from '../stores/apiStore.js';
import { useSmartPolling } from '../hooks/useSmartPolling.js';
import { formatDateTime } from '../utils/index.js';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCw,
  ExternalLink,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';

export const IncidentsPage = () => {
  const toast = useToastStore();
  const cachedSummary = useApiStore((s) => s.cachedSummary);
  const initialIncidents = cachedSummary?.recent_incidents || [];

  const [incidents, setIncidents] = useState(initialIncidents);
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'OPEN' | 'RESOLVED'
  const [isLoading, setIsLoading] = useState(initialIncidents.length === 0);

  const fetchIncidents = async (showLoadingState = false) => {
    try {
      if (showLoadingState) setIsLoading(true);
      const res = await metricsService.getDashboardSummary();
      setIncidents(res.data.recent_incidents || []);
    } catch (err) {
      toast.error('Failed to load incidents', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Live smart background polling every 12 seconds for incident alerts
  useSmartPolling(() => fetchIncidents(false), 12000, true);

  useEffect(() => {
    fetchIncidents(initialIncidents.length === 0);
  }, []);

  const openCount = incidents.filter((i) => i.status === 'OPEN').length;
  const resolvedCount = incidents.filter((i) => i.status === 'RESOLVED').length;

  const filteredIncidents = incidents.filter((inc) => {
    if (filter === 'OPEN') return inc.status === 'OPEN';
    if (filter === 'RESOLVED') return inc.status === 'RESOLVED';
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Incidents & Alert Feed</h1>
            {openCount > 0 && (
              <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-rose-400 border border-rose-500/20">
                {openCount} ACTIVE OUTAGE{openCount > 1 ? 'S' : ''}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real-time audit log of service outages, failure thresholds, and automatic resolution events.
          </p>
        </div>

        <Button
          onClick={() => fetchIncidents(true)}
          variant="outline"
          size="sm"
          icon={RotateCw}
          isLoading={isLoading}
        >
          Refresh Feed
        </Button>
      </div>

      {/* Summary Cards with Click-to-Filter */}
      {isLoading && incidents.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            title="Active Outages"
            value={openCount}
            subtitle={openCount === 0 ? 'All systems operational' : 'Requires immediate attention'}
            icon={AlertTriangle}
            color={openCount > 0 ? 'rose' : 'emerald'}
            isActive={filter === 'OPEN'}
            onClick={() => setFilter((prev) => (prev === 'OPEN' ? 'ALL' : 'OPEN'))}
          />
          <StatCard
            title="Resolved Incidents"
            value={resolvedCount}
            subtitle="Recovered automatically"
            icon={CheckCircle2}
            color="emerald"
            isActive={filter === 'RESOLVED'}
            onClick={() => setFilter((prev) => (prev === 'RESOLVED' ? 'ALL' : 'RESOLVED'))}
          />
          <StatCard
            title="Incident History"
            value={incidents.length}
            subtitle="Total tracked events"
            icon={Clock}
            color="sky"
            isActive={filter === 'ALL'}
            onClick={() => setFilter('ALL')}
          />
        </div>
      )}

      {/* Filter Tabs Bar */}
      <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1 text-xs w-fit">
        <button
          onClick={() => setFilter('ALL')}
          className={`rounded-md px-3 py-1 font-medium text-[11px] transition-all ${
            filter === 'ALL' ? 'bg-slate-800 text-white font-semibold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Incidents ({isLoading && incidents.length === 0 ? '—' : incidents.length})
        </button>
        <button
          onClick={() => setFilter('OPEN')}
          className={`rounded-md px-3 py-1 font-medium text-[11px] transition-all ${
            filter === 'OPEN' ? 'bg-slate-800 text-rose-400 font-semibold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Active Outages ({isLoading && incidents.length === 0 ? '—' : openCount})
        </button>
        <button
          onClick={() => setFilter('RESOLVED')}
          className={`rounded-md px-3 py-1 font-medium text-[11px] transition-all ${
            filter === 'RESOLVED' ? 'bg-slate-800 text-emerald-400 font-semibold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Resolved ({isLoading && incidents.length === 0 ? '—' : resolvedCount})
        </button>
      </div>

      {/* Incidents List Container */}
      {isLoading && incidents.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl border border-slate-800/80 bg-slate-900/30 p-5 animate-pulse flex items-center justify-between">
              <div className="space-y-2.5">
                <div className="h-4 w-40 rounded bg-slate-800" />
                <div className="h-3 w-64 rounded bg-slate-800/60" />
              </div>
              <div className="h-8 w-28 rounded-lg bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : filteredIncidents.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={filter === 'OPEN' ? 'Zero Active Outages' : 'No Incident Logs Recorded'}
          description={
            filter === 'OPEN'
              ? 'All your monitored API endpoints are currently healthy and responding within expected thresholds.'
              : 'No service degradation or downtime incidents recorded across your infrastructure.'
          }
          actionLabel={filter !== 'ALL' ? 'View all incident logs' : undefined}
          onAction={() => setFilter('ALL')}
          badgeText="Infrastructure Healthy"
        />
      ) : (
        <div className="space-y-3">
          {filteredIncidents.map((inc) => (
            <div
              key={inc.id}
              className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-sm ${
                inc.status === 'OPEN'
                  ? 'border-rose-500/40 bg-gradient-to-r from-rose-950/30 via-[#0d131f] to-[#0d131f] border-l-4 border-l-rose-500'
                  : 'border-slate-800/80 bg-[#0d131f]/70 hover:bg-slate-900/40'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border shrink-0 mt-0.5 ${
                    inc.status === 'OPEN'
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-400 shadow-sm'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {inc.status === 'OPEN' ? (
                    <AlertTriangle className="h-5 w-5 animate-pulse" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                        inc.status === 'OPEN'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {inc.status === 'OPEN' ? 'OUTAGE IN PROGRESS' : 'RESOLVED'}
                    </span>
                    <h3 className="font-bold text-white text-sm">{inc.api?.name || 'Monitored Service'}</h3>
                  </div>

                  <p className="text-xs text-slate-300 font-mono">{inc.reason || 'Consecutive failure threshold reached'}</p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                    <span>Started: {formatDateTime(inc.started_at)}</span>
                    {inc.resolved_at && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-400">Recovered: {formatDateTime(inc.resolved_at)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Duration & Action */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 border-t sm:border-t-0 border-slate-800/60 pt-3 sm:pt-0">
                <div className="text-left sm:text-right font-mono">
                  <span className="text-[10px] text-slate-500 uppercase block">Downtime Duration</span>
                  <span
                    className={`font-bold text-sm ${
                      inc.status === 'OPEN' ? 'text-rose-400 font-mono animate-pulse' : 'text-slate-300'
                    }`}
                  >
                    {inc.duration_minutes} min{inc.status === 'OPEN' ? ' (Ongoing)' : ''}
                  </span>
                </div>

                {inc.api?.id && (
                  <Link
                    to={`/apis/${inc.api.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-sky-400 hover:bg-sky-500/10 hover:border-sky-500/30 transition-colors shadow-sm"
                  >
                    <span>View Telemetry</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
