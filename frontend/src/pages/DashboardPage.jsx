import React, { useState, useEffect, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { apiService } from '../services/apiService.js';
import { metricsService } from '../services/metricsService.js';
import { StatCard } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { MetricCardSkeleton, ApiRowSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useToastStore } from '../stores/toastStore.js';
import { useApiStore } from '../stores/apiStore.js';
import { formatDateTime, formatDuration } from '../utils/index.js';
import { useSmartPolling } from '../hooks/useSmartPolling.js';
import {
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Plus,
  Play,
  RotateCw,
  ChevronRight,
  Copy,
  Check,
  LayoutGrid,
  List,
  TrendingUp,
  X,
  Sparkles,
  Zap,
  Radio,
} from 'lucide-react';

export const DashboardPage = () => {
  const { refreshKey, triggerRefresh, openAddModal } = useOutletContext();
  const toast = useToastStore();
  const { cachedSummary, cachedApis, setCachedDashboard } = useApiStore();

  const [summary, setSummary] = useState(cachedSummary);
  const [apis, setApis] = useState(cachedApis || []);
  const [isLoading, setIsLoading] = useState(!cachedSummary && (!cachedApis || cachedApis.length === 0));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [checkingApiId, setCheckingApiId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const fetchData = async (showSkeleton = false) => {
    try {
      if (showSkeleton) setIsLoading(true);
      const [summaryRes, apisRes] = await Promise.all([
        metricsService.getDashboardSummary(),
        apiService.getApis(),
      ]);
      const newSummary = summaryRes.data;
      const newApis = apisRes.data || [];

      setSummary(newSummary);
      setApis(newApis);
      setCachedDashboard(newSummary, newApis);
    } catch (err) {
      toast.error('Failed to load dashboard data', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Instant reactive synchronization with global Zustand store
  useEffect(() => {
    if (cachedApis) {
      setApis(cachedApis);
    }
    if (cachedSummary) {
      setSummary(cachedSummary);
    }
  }, [cachedApis, cachedSummary]);

  // Live smart background polling every 10 seconds (aligned with worker telemetry cycle)
  useSmartPolling(() => fetchData(false), 10000, true);

  useEffect(() => {
    // If we have cached data, fetch in background silently without blocking skeleton
    fetchData(!summary);
  }, [refreshKey]);

  const handleTriggerCheck = async (e, api) => {
    e.preventDefault();
    e.stopPropagation();
    setCheckingApiId(api.id);

    try {
      const res = await apiService.triggerManualCheck(api.id);
      const { check, healthStatus } = res.data;

      // Instant optimistic state update for target API card/row
      setApis((prev) =>
        prev.map((item) =>
          item.id === api.id
            ? {
                ...item,
                current_status: healthStatus || item.current_status,
                latest_latency: check?.response_time_ms ?? item.latest_latency,
                last_checked_at: check?.checked_at || new Date().toISOString(),
              }
            : item
        )
      );

      if (check.is_success) {
        toast.success(
          `Check Passed: ${api.name}`,
          `HTTP ${check.status_code || 200} OK in ${check.response_time_ms}ms`
        );
      } else {
        toast.error(
          `Check Failed: ${api.name}`,
          check.error_message || `Returned HTTP ${check.status_code}`
        );
      }
      fetchData(false);
      triggerRefresh();
    } catch (err) {
      toast.error('Check failed to execute', err.message);
    } finally {
      setCheckingApiId(null);
    }
  };

  const handleCopyUrl = (e, url, id) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.info('Copied to clipboard', url);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearAllFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setMethodFilter('ALL');
  };

  const filteredApis = useMemo(() => {
    return apis.filter((api) => {
      const matchesSearch =
        search.trim() === '' ||
        api.name.toLowerCase().includes(search.toLowerCase()) ||
        api.url.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || api.current_status === statusFilter;
      const matchesMethod = methodFilter === 'ALL' || api.method === methodFilter;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [apis, search, statusFilter, methodFilter]);

  const methods = ['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'ALL' || methodFilter !== 'ALL';

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Top Banner Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-white">System Observability</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/20 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Monitoring Active
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real-time latency metrics, automated heartbeat health checks, and instant outage detection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => fetchData(true)}
            variant="outline"
            size="sm"
            icon={RotateCw}
            isLoading={isLoading}
            title="Refresh dashboard metrics"
          >
            Refresh
          </Button>
          <Button
            onClick={openAddModal}
            size="sm"
            icon={Plus}
            className="shadow-sm font-semibold"
          >
            Add Endpoint
          </Button>
        </div>
      </div>

      {/* First-Time User Onboarding Welcome Card */}
      {!isLoading && apis.length === 0 && (
        <div className="relative overflow-hidden rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/40 via-slate-900/60 to-indigo-950/30 p-6 sm:p-8 shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-400 border border-sky-500/20">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Welcome to API Pulse</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Start monitoring your APIs in under 30 seconds
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Add your first microservice or REST endpoint. API Pulse will continuously verify its response codes, track latency trends, and notify you the moment an outage occurs.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button onClick={openAddModal} size="sm" icon={Plus} className="shadow-md">
                Add Your First Endpoint
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Global Health Metrics KPI Grid (Interactive Click-to-Filter) */}
      {isLoading && !summary ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard
            title="Total Endpoints"
            value={summary?.total_apis || apis.length || 0}
            subtitle="Configured endpoints"
            icon={Layers}
            color="sky"
            isActive={statusFilter === 'ALL'}
            onClick={() => setStatusFilter('ALL')}
          />
          <StatCard
            title="Operational"
            value={summary?.up_count ?? apis.filter((a) => a.current_status === 'UP').length}
            subtitle={
              apis.length > 0
                ? `${summary?.up_count ?? apis.filter((a) => a.current_status === 'UP').length} of ${apis.length} healthy`
                : '100% healthy'
            }
            icon={CheckCircle2}
            color="emerald"
            isActive={statusFilter === 'UP'}
            onClick={() => setStatusFilter((prev) => (prev === 'UP' ? 'ALL' : 'UP'))}
          />
          <StatCard
            title="Degraded"
            value={summary?.degraded_count ?? apis.filter((a) => a.current_status === 'DEGRADED').length}
            subtitle="High latency (>1500ms)"
            icon={AlertTriangle}
            color="amber"
            isActive={statusFilter === 'DEGRADED'}
            onClick={() => setStatusFilter((prev) => (prev === 'DEGRADED' ? 'ALL' : 'DEGRADED'))}
          />
          <StatCard
            title="Outages"
            value={summary?.down_count ?? apis.filter((a) => a.current_status === 'DOWN').length}
            subtitle={
              (summary?.down_count || 0) > 0 ? 'Requires attention' : 'Zero active outages'
            }
            icon={Activity}
            color="rose"
            isActive={statusFilter === 'DOWN'}
            onClick={() => setStatusFilter((prev) => (prev === 'DOWN' ? 'ALL' : 'DOWN'))}
          />
          <StatCard
            title="24h Uptime"
            value={`${summary?.overall_uptime_24h ?? 100}%`}
            subtitle="Availability ratio"
            icon={TrendingUp}
            color="emerald"
          />
          <StatCard
            title="Avg Latency"
            value={`${summary?.avg_response_time_ms ?? 0}ms`}
            subtitle="Global response ping"
            icon={Clock}
            color="sky"
          />
        </div>
      )}

      {/* Filter & View Control Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800/80 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1 text-xs">
            {[
              { key: 'ALL', label: 'All Status' },
              { key: 'UP', label: '● UP' },
              { key: 'DEGRADED', label: '▲ DEGRADED' },
              { key: 'DOWN', label: '✕ DOWN' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-md px-2.5 py-1 font-medium transition-all text-[11px] ${
                  statusFilter === tab.key
                    ? 'bg-slate-800 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* HTTP Method Filter */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-mono font-medium text-slate-300 focus:border-sky-500 focus:outline-none"
            >
              {methods.map((m) => (
                <option key={m} value={m}>
                  {m === 'ALL' ? 'All Methods' : m}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/40 px-2.5 py-1 text-[11px] text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-3 w-3" />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Search Input with Clear Button */}
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name or URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900/60 pl-8 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-2 p-0.5 text-slate-400 hover:text-white"
                title="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Grid / Table View Toggle */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900/60 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-slate-800 text-sky-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              title="Card Grid View"
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-slate-800 text-sky-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              title="Dense Table View"
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Showing count indicator */}
      {apis.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span>
            Showing <strong className="text-white font-mono">{filteredApis.length}</strong> of{' '}
            <strong className="text-white font-mono">{apis.length}</strong> endpoints
          </span>
        </div>
      )}

      {/* Monitored APIs Section */}
      {isLoading && apis.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ApiRowSkeleton key={i} />
          ))}
        </div>
      ) : filteredApis.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? `No endpoints match your filters` : 'No monitored APIs yet'}
          description={
            hasActiveFilters
              ? search
                ? `No APIs found matching "${search}". Clear your search query or reset status filters.`
                : 'No endpoints found under the selected status/method filters.'
              : 'Add your first API endpoint to start collecting real-time latency metrics and automated alerts.'
          }
          actionLabel={hasActiveFilters ? 'Clear all filters' : 'Add First Endpoint'}
          onAction={hasActiveFilters ? clearAllFilters : openAddModal}
          isSearch={hasActiveFilters}
        />
      ) : viewMode === 'grid' ? (
        /* Modern Card Grid View */
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {filteredApis.map((api) => (
            <Link
              key={api.id}
              to={`/apis/${api.id}`}
              className="group relative flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#0d131f]/70 p-4 transition-all duration-200 hover:border-slate-700 hover:bg-[#0f172a] shadow-sm hover:shadow-md"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-sky-400 border border-slate-700/80 shrink-0">
                      {api.method}
                    </span>
                    <h3 className="font-semibold text-white text-xs truncate group-hover:text-sky-400 transition-colors">
                      {api.name}
                    </h3>
                  </div>
                  <StatusBadge status={api.current_status} size="xs" />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-950/60 px-2 py-1 rounded-md border border-slate-800/60">
                  <span className="truncate max-w-[220px]">{api.url}</span>
                  <button
                    onClick={(e) => handleCopyUrl(e, api.url, api.id)}
                    className="p-1 hover:text-white transition-colors"
                    title="Copy URL"
                  >
                    {copiedId === api.id ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-slate-500 hover:text-slate-300" />
                    )}
                  </button>
                </div>
              </div>

              {/* Stats Footer */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3 text-[11px]">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-mono">Uptime</span>
                    <span className={`font-mono font-semibold ${api.uptime_24h >= 99 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {api.uptime_24h}%
                    </span>
                  </div>
                  <div className="h-4 w-px bg-slate-800" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-mono">Latency</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {api.latest_latency !== null ? `${api.latest_latency}ms` : '—'}
                    </span>
                  </div>
                  <div className="h-4 w-px bg-slate-800" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-mono">Interval</span>
                    <span className="font-mono text-slate-400">{api.check_interval}s</span>
                  </div>
                </div>

                <button
                  onClick={(e) => handleTriggerCheck(e, api)}
                  disabled={checkingApiId === api.id}
                  title="Run instant manual check"
                  className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/90 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-sky-500/40 hover:text-sky-400 transition-colors"
                >
                  <Play className={`h-2.5 w-2.5 ${checkingApiId === api.id ? 'animate-spin text-sky-400' : ''}`} />
                  <span>{checkingApiId === api.id ? 'Pinging...' : 'Ping'}</span>
                </button>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* Dense Table View */
        <div className="rounded-xl border border-slate-800/80 bg-[#0d131f]/70 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Endpoint</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Response Time</th>
                  <th className="px-3 py-2.5 font-semibold">24h Uptime</th>
                  <th className="px-3 py-2.5 font-semibold">Interval</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Quick Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredApis.map((api) => (
                  <tr key={api.id} className="hover:bg-slate-900/60 transition-colors group">
                    <td className="px-4 py-3">
                      <Link to={`/apis/${api.id}`} className="flex items-center gap-2">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-sky-400 border border-slate-700">
                          {api.method}
                        </span>
                        <div>
                          <p className="font-sans font-semibold text-white group-hover:text-sky-400 transition-colors">
                            {api.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate max-w-sm font-mono">{api.url}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-3 font-sans">
                      <StatusBadge status={api.current_status} size="xs" />
                    </td>
                    <td className="px-3 py-3 text-slate-200 font-semibold">
                      {api.latest_latency !== null ? `${api.latest_latency} ms` : '—'}
                    </td>
                    <td className={`px-3 py-3 font-semibold ${api.uptime_24h >= 99 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {api.uptime_24h}%
                    </td>
                    <td className="px-3 py-3 text-slate-400">
                      {api.check_interval}s
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        onClick={(e) => handleTriggerCheck(e, api)}
                        disabled={checkingApiId === api.id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-sans font-medium text-slate-300 hover:border-sky-500/40 hover:text-sky-400 transition-colors"
                      >
                        <Play className={`h-2.5 w-2.5 ${checkingApiId === api.id ? 'animate-spin text-sky-400' : ''}`} />
                        <span>{checkingApiId === api.id ? 'Testing...' : 'Test'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Incident Stream */}
      {summary && summary.recent_incidents && summary.recent_incidents.length > 0 && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0d131f]/70 p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Incidents Stream</h3>
            </div>
            <Link to="/incidents" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-medium">
              <span>View all incidents</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-800/60">
            {summary.recent_incidents.map((inc) => (
              <div key={inc.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                      inc.status === 'OPEN'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {inc.status}
                  </span>
                  <div>
                    <span className="font-semibold text-white">{inc.api?.name || 'Endpoint'}</span>
                    <p className="text-[11px] text-slate-400 font-mono">{inc.reason || 'Threshold exceeded'}</p>
                  </div>
                </div>

                <div className="text-right text-slate-400 text-[11px] font-mono">
                  <p className="text-slate-300 font-semibold">{formatDateTime(inc.started_at)}</p>
                  <p className="text-slate-500">
                    Duration: {formatDuration(inc.duration_minutes * 60)}
                    {inc.status === 'OPEN' ? ' (Ongoing)' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

