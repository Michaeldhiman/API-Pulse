import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import { apiService } from '../services/apiService.js';
import { metricsService } from '../services/metricsService.js';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { LatencyChart } from '../components/LatencyChart.jsx';
import { ApiModal } from '../components/ApiModal.jsx';
import { Button } from '../components/ui/Button.jsx';
import { MetricCardSkeleton, ChartSkeleton, ApiHeaderSkeleton, TableSkeleton, Spinner } from '../components/ui/Skeleton.jsx';
import { useToastStore } from '../stores/toastStore.js';
import { useApiStore } from '../stores/apiStore.js';
import { useClipboard } from '../hooks/index.js';
import { useSmartPolling } from '../hooks/useSmartPolling.js';
import { formatDateTime, formatTime, formatExactDateRange } from '../utils/index.js';
import {
  ArrowLeft,
  Play,
  Settings,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Bell,
  Layers,
  Activity,
  Copy,
  Check,
  Pause,
  Clock,
  TrendingUp,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const ApiDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { triggerRefresh } = useOutletContext();
  const toast = useToastStore();
  const { copied, copy } = useClipboard();

  const { cachedApiDetails, cachedApis, setCachedApiDetail, removeCachedApi } = useApiStore();
  const initialCache = cachedApiDetails[id] || null;
  const initialApiFromList = cachedApis.find((a) => a.id === id) || null;

  const [api, setApi] = useState(initialCache?.api || initialApiFromList);
  const [metrics, setMetrics] = useState(initialCache?.metrics || null);
  const [checks, setChecks] = useState(initialCache?.checks || []);
  const [incidents, setIncidents] = useState(initialCache?.incidents || []);
  const [page, setPage] = useState(initialCache?.pagination?.page || 1);
  const [totalPages, setTotalPages] = useState(initialCache?.pagination?.totalPages || 1);
  const [totalCount, setTotalCount] = useState(initialCache?.pagination?.total || 0);
  const [logFilter, setLogFilter] = useState('ALL'); // 'ALL' | 'FAILURE' | 'SUCCESS'
  const [timeframe, setTimeframe] = useState('24h');
  const [isLoading, setIsLoading] = useState(!initialCache && !initialApiFromList);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Sync state when navigating between different APIs
  useEffect(() => {
    const freshCache = cachedApiDetails[id] || null;
    const freshApiFromList = cachedApis.find((a) => a.id === id) || null;

    if (freshCache) {
      setApi(freshCache.api);
      setMetrics(freshCache.metrics);
      setChecks(freshCache.checks);
      setIncidents(freshCache.incidents);
      setTotalPages(freshCache.pagination?.totalPages || 1);
      setTotalCount(freshCache.pagination?.total || 0);
      setIsLoading(false);
    } else {
      setApi(freshApiFromList);
      setMetrics(null);
      setChecks([]);
      setIncidents([]);
      setTotalPages(1);
      setTotalCount(0);
      setIsLoading(!freshApiFromList);
    }

    setPage(1);
    setLogFilter('ALL');
    fetchApiDetails(1, !freshCache && !freshApiFromList);
  }, [id]);

  // Live smart background polling every 10 seconds for real-time charts & telemetry
  useSmartPolling(
    () => fetchApiDetails(page, false),
    10000,
    Boolean(id && !isDeleting)
  );

  // Full fetch for initial load & background revalidation
  const fetchApiDetails = async (targetPage = 1, showSkeleton = false) => {
    try {
      if (showSkeleton) setIsLoading(true);
      const [apiRes, metricsRes, checksRes, incidentsRes] = await Promise.all([
        apiService.getApiById(id),
        metricsService.getApiMetrics(id, timeframe),
        metricsService.getApiChecks(id, {
          page: targetPage,
          limit: 10,
          ...(logFilter !== 'ALL' ? { status: logFilter } : {}),
        }),
        metricsService.getApiIncidents(id),
      ]);

      const fetchedApi = apiRes.data;
      const fetchedMetrics = metricsRes.data;
      const fetchedChecks = checksRes.data.checks || [];
      const paginationData = checksRes.data.pagination || { page: 1, totalPages: 1, total: 0 };
      const fetchedIncidents = incidentsRes.data || [];

      setApi(fetchedApi);
      setMetrics(fetchedMetrics);
      setChecks(fetchedChecks);
      setTotalPages(paginationData.totalPages || 1);
      setTotalCount(paginationData.total || 0);
      setIncidents(fetchedIncidents);

      // Persist to instant client cache
      setCachedApiDetail(id, {
        api: fetchedApi,
        metrics: fetchedMetrics,
        checks: fetchedChecks,
        incidents: fetchedIncidents,
        pagination: paginationData,
      });
    } catch (err) {
      toast.error('Failed to load endpoint details', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Dedicated instant timeframe switch for the chart
  const handleTimeframeChange = async (newTimeframe) => {
    if (newTimeframe === timeframe) return;
    setTimeframe(newTimeframe);
    setIsChartLoading(true);
    try {
      const metricsRes = await metricsService.getApiMetrics(id, newTimeframe);
      setMetrics(metricsRes.data);
    } catch (err) {
      toast.error('Failed to load chart metrics', err.message);
    } finally {
      setIsChartLoading(false);
    }
  };

  // Filter logs by ALL, FAILURE, or SUCCESS
  const handleFilterChange = async (newFilter) => {
    if (newFilter === logFilter) return;
    setLogFilter(newFilter);
    setPage(1);
    setIsPageLoading(true);
    try {
      const params = { page: 1, limit: 10 };
      if (newFilter !== 'ALL') params.status = newFilter;
      const checksRes = await metricsService.getApiChecks(id, params);
      setChecks(checksRes.data.checks || []);
      const paginationData = checksRes.data.pagination || { page: 1, totalPages: 1, total: 0 };
      setTotalPages(paginationData.totalPages || 1);
      setTotalCount(paginationData.total || 0);
    } catch (err) {
      toast.error('Failed to filter logs', err.message);
    } finally {
      setIsPageLoading(false);
    }
  };

  // Ultra-fast dedicated query specifically for page transitions (does NOT re-run heavy metrics or charts)
  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
    setIsPageLoading(true);
    try {
      const params = { page: newPage, limit: 10 };
      if (logFilter !== 'ALL') params.status = logFilter;
      const checksRes = await metricsService.getApiChecks(id, params);
      setChecks(checksRes.data.checks || []);
      const paginationData = checksRes.data.pagination || { page: newPage, totalPages, total: totalCount };
      setTotalPages(paginationData.totalPages || 1);
      setTotalCount(paginationData.total || 0);
    } catch (err) {
      toast.error('Failed to load page logs', err.message);
    } finally {
      setIsPageLoading(false);
    }
  };

  useEffect(() => {
    // Run full fetch only when endpoint id changes
    fetchApiDetails(1, !api);
  }, [id]);

  const handleTriggerCheck = async () => {
    setIsChecking(true);
    try {
      const res = await apiService.triggerManualCheck(id);
      const { check, healthStatus } = res.data;
      
      // Instant optimistic state update for checks and endpoint status
      if (check) {
        setChecks((prev) => [check, ...prev.slice(0, 9)]);
      }
      if (healthStatus && api) {
        setApi((prev) => ({
          ...prev,
          current_status: healthStatus,
          last_checked_at: check?.checked_at || new Date().toISOString(),
        }));
      }

      if (check.is_success) {
        toast.success('Manual Check Passed', `HTTP ${check.status_code || 200} OK in ${check.response_time_ms}ms`);
      } else {
        toast.error('Manual Check Failed', check.error_message || `HTTP ${check.status_code}`);
      }

      setPage(1);
      // Soft background update for metrics
      fetchApiDetails(1, false);
      triggerRefresh();
    } catch (err) {
      toast.error('Failed to run check', err.message);
    } finally {
      setIsChecking(false);
    }
  };

  const handleToggleActive = async () => {
    if (!api) return;
    const prevActive = api.is_active;
    const nextActive = !prevActive;

    // 1. Instant 0ms Optimistic UI Toggle
    setApi((prev) => ({
      ...prev,
      is_active: nextActive,
    }));
    toast.success('Monitoring state updated', `Endpoint is now ${nextActive ? 'Active' : 'Paused'}`);

    // 2. Perform network update in background with rollback on error
    try {
      await apiService.updateApi(id, { is_active: nextActive });
      triggerRefresh();
    } catch (err) {
      // Rollback on failure
      setApi((prev) => ({ ...prev, is_active: prevActive }));
      toast.error('Failed to update state', err.message);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    // Instant 0ms cache eviction so dashboard immediately reflects deletion
    removeCachedApi(id);
    try {
      await apiService.deleteApi(id);
      toast.success('Endpoint deleted successfully');
      triggerRefresh();
      navigate('/dashboard');
    } catch (err) {
      toast.error('Failed to delete endpoint', err.message);
      setIsDeleting(false);
    }
  };

  const handleCopyUrl = () => {
    if (!api?.url) return;
    copy(api.url);
    toast.info('Copied to clipboard', api.url);
  };

  if (isLoading && !api) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
        <ApiHeaderSkeleton />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
        <ChartSkeleton />
        <TableSkeleton rows={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Breadcrumbs & Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400 transition-colors font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Observability Overview</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-mono font-bold text-sky-400 border border-slate-700">
              {api?.method || 'GET'}
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">{api?.name || 'Endpoint'}</h1>
            {api && <StatusBadge status={api.is_active ? api.current_status : 'PAUSED'} />}
          </div>

          {/* Endpoint URL Pill */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/60 border border-slate-800 px-2.5 py-1 rounded-lg w-fit">
            <span className="truncate max-w-md">{api?.url}</span>
            <button
              onClick={handleCopyUrl}
              className="text-slate-500 hover:text-slate-200 transition-colors p-0.5"
              title="Copy URL"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <a
              href={api?.url}
              target="_blank"
              rel="noreferrer"
              className="text-slate-500 hover:text-slate-200 transition-colors p-0.5"
              title="Open target URL in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={handleTriggerCheck}
            variant="outline"
            size="sm"
            icon={Play}
            isLoading={isChecking}
          >
            Ping Now
          </Button>

          <Button
            onClick={handleToggleActive}
            variant="outline"
            size="sm"
            icon={api?.is_active ? Pause : Play}
          >
            {api?.is_active ? 'Pause' : 'Resume'}
          </Button>

          <Button
            onClick={() => setIsEditModalOpen(true)}
            variant="secondary"
            size="sm"
            icon={Settings}
          >
            Edit
          </Button>

          <Button
            onClick={() => setShowDeleteConfirm(true)}
            variant="danger"
            size="sm"
            icon={Trash2}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Active Incident Diagnostics Alert (Only visible when an incident is OPEN) */}
      {incidents.some((i) => i.status === 'OPEN') && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 shadow-lg shadow-rose-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400 mt-0.5">
              <AlertCircle className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-rose-500 px-2 py-0.5 text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                  Active Incident
                </span>
                <h4 className="text-sm font-bold text-white">Continuous Check Failures Detected</h4>
              </div>
              <p className="text-xs text-rose-300 mt-1 leading-relaxed">
                {incidents.find((i) => i.status === 'OPEN')?.reason || 'Health checks have exceeded the failure threshold.'}
              </p>
              <p className="text-[11px] text-rose-400/80 font-mono mt-0.5">
                Triggered: {formatDateTime(incidents.find((i) => i.status === 'OPEN')?.started_at)}
              </p>
            </div>
          </div>

          <Button
            onClick={handleTriggerCheck}
            variant="outline"
            size="sm"
            isLoading={isChecking}
            className="border-rose-500/40 text-rose-300 hover:bg-rose-500/20 shrink-0"
          >
            Re-verify Endpoint Now
          </Button>
        </div>
      )}

      {/* Dual-Layer Observability Panel Card */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0d131f]/90 p-5 sm:p-6 space-y-5 shadow-2xl ring-1 ring-white/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
              <h3 className="text-sm font-bold text-white tracking-wide">Performance & Observability Telemetry</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5 font-mono">
              <span className="text-slate-300 font-sans">
                {metrics?.range?.label || `Last ${timeframe.toUpperCase()}`} ·
              </span>
              <span className="text-sky-400/90">
                {metrics?.range
                  ? formatExactDateRange(metrics.range.start, metrics.range.end, timeframe)
                  : 'Synchronizing timeline...'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isChartLoading && <Spinner size="xs" label="Syncing..." />}

            {/* Timeframe Selector Pills (1H, 6H, 24H, 7D, 30D) */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 font-mono text-xs">
              {['1h', '6h', '24h', '7d', '30d'].map((t) => (
                <button
                  key={t}
                  onClick={() => handleTimeframeChange(t)}
                  disabled={isChartLoading}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    timeframe === t
                      ? 'bg-sky-500 text-slate-950 shadow-sm shadow-sky-500/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`transition-opacity duration-200 ${isChartLoading ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
          {!metrics ? (
            <ChartSkeleton />
          ) : (
            <LatencyChart
              data={metrics.buckets || metrics.chart_data || []}
              summary={metrics.summary || null}
              height={250}
              degradedThreshold={metrics?.degraded_threshold || api?.degraded_threshold || 1500}
              stats={metrics?.latency || {}}
              timeframe={timeframe}
              uptimePercentage={metrics?.uptime?.[timeframe] ?? 100}
              checkInterval={api?.check_interval ?? 60}
              onTriggerCheck={handleTriggerCheck}
              isChecking={isChecking}
            />
          )}
        </div>
      </div>

      {/* Recent Health Checks Log Table */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0d131f]/70 p-5 space-y-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Live Health Check Logs</h3>
              <p className="text-[11px] text-slate-400">Detailed execution record of automated and manual pings.</p>
            </div>
            {isPageLoading && <Spinner size="xs" label="Updating..." />}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 p-0.5 font-mono text-[10px]">
              <button
                onClick={() => handleFilterChange('ALL')}
                disabled={isPageLoading}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  logFilter === 'ALL'
                    ? 'bg-slate-800 text-sky-400 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                All ({metrics?.total_checks || totalCount})
              </button>
              <button
                onClick={() => handleFilterChange('FAILURE')}
                disabled={isPageLoading}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                  logFilter === 'FAILURE'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-rose-300 border border-transparent'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                Failures ({metrics?.failed_checks || 0})
              </button>
              <button
                onClick={() => handleFilterChange('SUCCESS')}
                disabled={isPageLoading}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                  logFilter === 'SUCCESS'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-emerald-300 border border-transparent'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Success ({metrics?.successful_checks || 0})
              </button>
            </div>

            <div className="flex items-center gap-2">
              {page > 1 && (
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={isPageLoading}
                  className="text-[10px] font-mono text-sky-400 hover:text-sky-300 underline transition-colors disabled:opacity-50"
                  title="Jump to latest checks"
                >
                  Jump to Latest (Page 1)
                </button>
              )}
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
                Page {page} of {totalPages}
              </span>
            </div>
          </div>
        </div>

        <div className={`overflow-x-auto transition-opacity duration-150 ${isPageLoading ? 'opacity-50' : 'opacity-100'}`}>
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/60 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-3 py-2">Timestamp</th>
                <th className="px-3 py-2">Result</th>
                <th className="px-3 py-2">Status Code</th>
                <th className="px-3 py-2">Latency</th>
                <th className="px-3 py-2">Message / Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-[11px]">
              {checks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-3 py-8 text-center text-slate-500 font-sans">
                    No checks recorded yet for this endpoint.
                  </td>
                </tr>
              ) : (
                checks.map((check) => (
                  <tr key={check.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">
                      {new Date(check.checked_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 font-sans">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          check.is_success
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${check.is_success ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        {check.is_success ? 'SUCCESS' : 'FAILURE'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-200 font-bold">
                      {check.status_code ? `HTTP ${check.status_code}` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-200">
                      {check.response_time_ms !== null ? `${check.response_time_ms} ms` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-400 font-sans truncate max-w-xs">
                      {check.error_message || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
            <Button
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1 || isPageLoading}
              variant="outline"
              size="xs"
              icon={ChevronLeft}
            >
              Previous
            </Button>
            <span className="text-xs text-slate-400 font-mono">
              Page {page} of {totalPages} ({totalCount} total checks)
            </span>
            <Button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages || isPageLoading}
              variant="outline"
              size="xs"
              icon={ChevronRight}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Incident History Timeline */}
      {incidents.length > 0 && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0d131f]/70 p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-800/60 pb-3">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Incident Timeline</h3>
          </div>

          <div className="divide-y divide-slate-800/60">
            {incidents.map((inc) => (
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
                    <span className="font-semibold text-white">{inc.reason || 'Health check threshold exceeded'}</span>
                    <p className="text-[11px] text-slate-400 font-mono">Started: {formatDateTime(inc.started_at)}</p>
                  </div>
                </div>

                <div className="text-right text-slate-400 text-[11px] font-mono">
                  <p>{inc.resolved_at ? `Resolved: ${formatTime(inc.resolved_at)}` : 'Active Outage'}</p>
                  <p className="text-slate-500">Duration: {inc.duration_minutes}m</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0d131f] p-5 space-y-4 shadow-2xl animate-fade-in my-auto">
              <div className="flex items-center gap-3 text-rose-400">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Delete Endpoint</h4>
                  <p className="text-xs text-slate-400">This action cannot be undone.</p>
                </div>
              </div>

              <p className="text-xs text-slate-300">
                Are you sure you want to delete <strong className="text-white font-mono">{api?.name}</strong>? All historical check metrics and incidents will be deleted.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleDelete}
                  isLoading={isDeleting}
                >
                  Delete Endpoint
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Edit Modal */}
      {api && (
        <ApiModal
          isOpen={isEditModalOpen}
          initialData={api}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            fetchApiDetails();
            triggerRefresh();
          }}
        />
      )}
    </div>
  );
};
