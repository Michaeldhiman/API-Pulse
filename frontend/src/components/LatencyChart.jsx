import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  formatFullCalendarDateTime,
  formatBucketTimeRange,
  formatLatency,
} from '../utils/index.js';
import {
  Activity,
  Clock,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Zap,
  AlertCircle,
  Flag,
  CheckCircle2,
  Info,
} from 'lucide-react';

/* ─── High-Fidelity Custom Tooltip ─── */
const CustomTooltip = ({ active, payload, degradedThreshold = 1500 }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;

    // Handle NO_DATA Inactive Bucket
    if (data.status === 'NO_DATA' || (data.total_checks === 0 && data.p50 === null && data.avg === null)) {
      return (
        <div className="rounded-xl border border-slate-800 bg-[#090d16]/95 p-3.5 shadow-2xl backdrop-blur-md text-xs font-mono min-w-[240px] pointer-events-none space-y-1.5">
          <div className="text-slate-300 font-sans font-semibold text-[11px] border-b border-slate-800/80 pb-1.5">
            {formatBucketTimeRange(data.bucket_start, data.bucket_end)}
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-[11px] py-1">
            <span className="h-2 w-2 rounded-full bg-slate-700" />
            <span>NO DATA · Monitoring inactive</span>
          </div>
        </div>
      );
    }

    const isDown = data.status === 'DOWN' || data.uptime_pct < 90;
    const isDegraded = data.status === 'DEGRADED' || (!isDown && ((data.p95 && data.p95 > degradedThreshold) || (data.avg && data.avg > degradedThreshold)));
    const hasIncident = Boolean(data.incident);

    return (
      <div className="rounded-xl border border-slate-800 bg-[#090d16]/95 p-3.5 shadow-2xl backdrop-blur-md text-xs font-mono min-w-[260px] pointer-events-none space-y-2">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <span className="font-sans font-semibold text-white text-[11px]">
            {formatBucketTimeRange(data.bucket_start, data.bucket_end)}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
              isDown
                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                : isDegraded
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {isDown ? 'OUTAGE / DOWN' : isDegraded ? 'DEGRADED' : 'UP (HEALTHY)'}
          </span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          {data.p50 !== null && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">P50 (Median):</span>
              <span className="font-bold text-sky-400 font-mono">{data.p50} ms</span>
            </div>
          )}

          {data.avg !== null && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Avg Latency:</span>
              <span className="font-semibold text-slate-200 font-mono">{data.avg} ms</span>
            </div>
          )}

          {data.p95 !== null && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">P95 Tail:</span>
              <span className={`font-bold font-mono ${data.p95 > degradedThreshold ? 'text-amber-400' : 'text-slate-300'}`}>
                {data.p95} ms
              </span>
            </div>
          )}

          {data.p99 !== null && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">P99 Tail:</span>
              <span className={`font-bold font-mono ${data.p99 > degradedThreshold ? 'text-rose-400' : 'text-slate-300'}`}>
                {data.p99} ms
              </span>
            </div>
          )}

          {data.max !== null && data.min !== null && (
            <div className="flex items-center justify-between text-slate-400 text-[10px]">
              <span>Min / Max:</span>
              <span className="text-slate-300 font-mono">
                {data.min}ms / {data.max}ms
              </span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-800/60 pt-1.5 text-[10px]">
            <span className="text-slate-400">Samples in Bucket:</span>
            <span className="text-slate-300">
              {data.successful_checks}/{data.total_checks} passed ({data.uptime_pct ?? 100}%)
            </span>
          </div>

          {hasIncident && (
            <div className="mt-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] text-rose-300 font-sans flex items-center gap-1.5">
              <Flag className="h-3 w-3 text-rose-400 shrink-0" />
              <span className="truncate">Incident: {data.incident.reason || 'Threshold breach'}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

/* ─── Synchronized Health Timeline Ribbon (Memoized for high-FPS telemetry) ─── */
const HealthRibbon = React.memo(function HealthRibbon({ buckets = [], degradedThreshold, hoveredIndex, setHoveredIndex }) {
  if (!buckets || buckets.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <span className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-sky-400" />
          Availability & Incident Timeline
        </span>
        <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-emerald-400 inline-block" /> UP
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-amber-400 inline-block" /> Degraded
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-rose-400 inline-block" /> Down
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-slate-700 inline-block" /> No Data
          </span>
          <span className="flex items-center gap-1">
            <Flag className="h-2.5 w-2.5 text-rose-400" /> Incident
          </span>
        </div>
      </div>

      {/* Continuous Ribbon Segments */}
      <div className="flex h-4 w-full gap-[1.5px] rounded-md bg-slate-950 p-[2px] border border-slate-800/80">
        {buckets.map((b, idx) => {
          const isNoData = b.status === 'NO_DATA';
          const isDown = b.status === 'DOWN';
          const isDegraded = b.status === 'DEGRADED';
          const hasIncident = Boolean(b.incident);
          const isHovered = hoveredIndex === idx;

          let bgClass = 'bg-emerald-500/80 hover:bg-emerald-400';
          if (isNoData) bgClass = 'bg-slate-800/60 hover:bg-slate-700/80';
          else if (isDown) bgClass = 'bg-rose-500/90 hover:bg-rose-400';
          else if (isDegraded) bgClass = 'bg-amber-500/90 hover:bg-amber-400';

          return (
            <div
              key={idx}
              className={`relative flex-1 h-full rounded-[1px] transition-all cursor-pointer ${bgClass} ${
                isHovered ? 'ring-1.5 ring-white z-10 brightness-125' : 'opacity-90'
              }`}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              title={`${formatBucketTimeRange(b.bucket_start, b.bucket_end)}: ${b.status}${
                hasIncident ? ' (Incident Active)' : ''
              }`}
            >
              {hasIncident && (
                <span className="absolute inset-x-0 top-0.5 mx-auto h-1 w-1 rounded-full bg-white shadow-[0_0_4px_#fff]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

/* ─── Main Dual-Layer Observability Panel ─── */
export const LatencyChart = ({
  data = [],
  summary = null,
  height = 240,
  degradedThreshold = 1500,
  stats = {},
  timeframe = '24h',
  uptimePercentage = 100,
  checkInterval = 60,
  onTriggerCheck = null,
  isChecking = false,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [showP50, setShowP50] = useState(true);
  const [showP95, setShowP95] = useState(true);
  const [showP99, setShowP99] = useState(false);
  const [showThreshold, setShowThreshold] = useState(true);

  // Check if data is truly empty (0 checks ever recorded)
  const totalRecordedChecks = summary?.total_checks ?? data.reduce((acc, b) => acc + (b.total_checks || 0), 0);
  const hasChecks = totalRecordedChecks > 0;

  // Empty State (Zero monitoring checks)
  if (!hasChecks) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/30 p-8 text-center text-slate-400 font-mono text-xs space-y-2">
        <div className="h-10 w-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 animate-pulse">
          <Clock className="h-5 w-5" />
        </div>
        <h4 className="font-bold text-white text-sm font-sans">Waiting for the first health check</h4>
        <p className="max-w-sm text-[11px] text-slate-500 font-sans leading-relaxed">
          Background monitoring runs automatically every <span className="text-sky-400 font-mono">{checkInterval} seconds</span>. Once the first check executes, real-time telemetry and health curves will appear here.
        </p>
        {onTriggerCheck && (
          <button
            onClick={onTriggerCheck}
            disabled={isChecking}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-sky-500/15 border border-sky-500/30 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 hover:text-white transition-all cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Zap className="h-3.5 w-3.5 text-sky-400" />
            {isChecking ? 'Pinging Endpoint...' : 'Ping Endpoint Now'}
          </button>
        )}
      </div>
    );
  }

  // Key KPI stats directly from summary or stats
  const p50Latency = summary?.p50_ms ?? stats.p50 ?? null;
  const p95Latency = summary?.p95_ms ?? stats.p95 ?? null;
  const p99Latency = summary?.p99_ms ?? stats.p99 ?? null;
  const avgLatency = summary?.avg_ms ?? stats.avg ?? 0;
  const uptimeVal = summary?.uptime_pct ?? uptimePercentage ?? 100;
  const hasSufficientData = summary?.has_sufficient_data ?? (summary?.sample_count >= 20);

  // X-Axis tick formatter based on timeframe
  const formatXAxisTick = (tickEpoch) => {
    if (!tickEpoch) return '';
    const d = new Date(tickEpoch);
    if (isNaN(d.getTime())) return '';

    if (timeframe === '1h' || timeframe === '6h') {
      return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    }
    if (timeframe === '24h') {
      const hours = d.getHours();
      if (hours === 0) {
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      }
      return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    }
    // 7D, 30D
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  // Count non-empty points to determine dot density
  const validDataPoints = data.filter((d) => d.p50 !== null || d.latency !== null);
  const isSparse = validDataPoints.length <= 15;

  return (
    <div className="space-y-4">
      {/* Key Performance Metrics KPI Bar (P50, Avg, P95, P99, Uptime) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase">P50 (Median)</span>
            <p className="font-mono text-base font-bold text-sky-400">
              {p50Latency !== null ? p50Latency : '—'} <span className="text-xs font-normal text-slate-500">ms</span>
            </p>
          </div>
          <Activity className="h-4 w-4 text-sky-400" />
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase">Avg Latency</span>
            <p className="font-mono text-base font-bold text-slate-100">
              {avgLatency} <span className="text-xs font-normal text-slate-500">ms</span>
            </p>
          </div>
          <Clock className="h-4 w-4 text-slate-400" />
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400 font-mono uppercase">P95 Latency</span>
              {!hasSufficientData && (
                <span title="Accumulating baseline samples" className="text-slate-500">
                  <Info className="h-3 w-3" />
                </span>
              )}
            </div>
            <p className={`font-mono text-base font-bold ${p95Latency && p95Latency > degradedThreshold ? 'text-amber-400' : 'text-slate-100'}`}>
              {p95Latency !== null ? p95Latency : '—'} <span className="text-xs font-normal text-slate-500">ms</span>
            </p>
          </div>
          <AlertTriangle className="h-4 w-4 text-amber-400" />
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase">P99 Latency</span>
            <p className={`font-mono text-base font-bold ${p99Latency && p99Latency > degradedThreshold ? 'text-rose-400' : 'text-slate-100'}`}>
              {p99Latency !== null ? p99Latency : '—'} <span className="text-xs font-normal text-slate-500">ms</span>
            </p>
          </div>
          <AlertCircle className="h-4 w-4 text-purple-400" />
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase">{timeframe.toUpperCase()} Uptime</span>
            <p className="font-mono text-base font-bold text-emerald-400">
              {uptimeVal}%
            </p>
          </div>
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
        </div>
      </div>

      {/* Layer 1: Synchronized Health Timeline Ribbon */}
      <HealthRibbon
        buckets={data}
        degradedThreshold={degradedThreshold}
        hoveredIndex={hoveredIndex}
        setHoveredIndex={setHoveredIndex}
      />

      {/* Layer 2 Controls: Metric Visibility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <button
            onClick={() => setShowP50(!showP50)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              showP50
                ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            P50 Median
          </button>

          <button
            onClick={() => setShowP95(!showP95)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              showP95
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            P95 Tail
          </button>

          <button
            onClick={() => setShowP99(!showP99)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              showP99
                ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-purple-400" />
            P99 Tail
          </button>

          <button
            onClick={() => setShowThreshold(!showThreshold)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              showThreshold
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400/90'
                : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-0.5 w-2 bg-amber-400 inline-block" />
            Threshold ({degradedThreshold}ms)
          </button>
        </div>

        {!hasSufficientData && (
          <span className="text-[10px] text-slate-500 font-mono">
            Baseline confidence: {summary?.sample_count || 0}/20 pings
          </span>
        )}
      </div>

      {/* Layer 2: Response Latency Quantitative Graph (Continuous Temporal Scale) */}
      <div className="relative pt-1">
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 12, right: 18, left: 0, bottom: 0 }}
              onMouseMove={(state) => {
                if (state?.activeTooltipIndex !== undefined) {
                  setHoveredIndex(state.activeTooltipIndex);
                }
              }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <linearGradient id="p50Gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                  <stop offset="60%" stopColor="#0ea5e9" stopOpacity={0.08} />
                  <stop offset="98%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="p95Gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                  <stop offset="98%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.6} />

              <XAxis
                dataKey="time_epoch"
                domain={['dataMin', 'dataMax']}
                type="number"
                tickFormatter={formatXAxisTick}
                stroke="#64748b"
                fontSize={10}
                fontFamily="ui-monospace, monospace"
                tickLine={false}
                axisLine={{ stroke: '#1e293b' }}
                minTickGap={35}
                dy={5}
              />

              <YAxis
                stroke="#64748b"
                fontSize={10}
                fontFamily="ui-monospace, monospace"
                tickLine={false}
                axisLine={{ stroke: '#1e293b' }}
                unit="ms"
                width={50}
              />

              <Tooltip content={<CustomTooltip degradedThreshold={degradedThreshold} />} />

              {showThreshold && degradedThreshold && (
                <ReferenceLine
                  y={degradedThreshold}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeOpacity={0.75}
                  label={{
                    value: `Degraded Threshold (${degradedThreshold}ms)`,
                    fill: '#f59e0b',
                    fontSize: 10,
                    position: 'insideTopRight',
                  }}
                />
              )}

              {/* P95 Tail Latency Band */}
              {showP95 && (
                <Area
                  type="monotone"
                  dataKey="p95"
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  fillOpacity={1}
                  fill="url(#p95Gradient)"
                  connectNulls={false}
                  isAnimationActive={false}
                  dot={(dotProps) => {
                    const { cx, cy, payload, key } = dotProps;
                    if (cx === undefined || cy === undefined || !payload || payload.p95 === null) return null;
                    if (isSparse) {
                      return (
                        <circle
                          key={key || `p95-dot-${payload.timestamp}`}
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill="#78350f"
                          stroke="#f59e0b"
                          strokeWidth={1.5}
                        />
                      );
                    }
                    return null;
                  }}
                  activeDot={{ r: 4.5, stroke: '#f59e0b', strokeWidth: 1.5, fill: '#78350f' }}
                />
              )}

              {/* P99 Extreme Tail Line */}
              {showP99 && (
                <Line
                  type="monotone"
                  dataKey="p99"
                  stroke="#c084fc"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  connectNulls={false}
                  isAnimationActive={false}
                  dot={(dotProps) => {
                    const { cx, cy, payload, key } = dotProps;
                    if (cx === undefined || cy === undefined || !payload || payload.p99 === null) return null;
                    return (
                      <circle
                        key={key || `p99-dot-${payload.timestamp}`}
                        cx={cx}
                        cy={cy}
                        r={3.5}
                        fill="#581c87"
                        stroke="#c084fc"
                        strokeWidth={1.5}
                      />
                    );
                  }}
                  activeDot={{ r: 5, stroke: '#c084fc', strokeWidth: 2, fill: '#581c87' }}
                />
              )}

              {/* P50 Median Baseline Area */}
              {showP50 && (
                <Area
                  type="monotone"
                  dataKey="p50"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#p50Gradient)"
                  connectNulls={false}
                  isAnimationActive={false}
                  dot={(dotProps) => {
                    const { cx, cy, payload, key } = dotProps;
                    if (cx === undefined || cy === undefined || !payload || payload.p50 === null) return null;

                    // Clean compact indicator for downtime bucket
                    if (payload.status === 'DOWN') {
                      return (
                        <circle
                          key={key || `dot-${payload.timestamp}`}
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill="#f43f5e"
                          stroke="#9f1239"
                          strokeWidth={1}
                        />
                      );
                    }

                    // Render amber dot for degraded latency
                    if (payload.status === 'DEGRADED' || payload.p50 > degradedThreshold) {
                      return (
                        <circle
                          key={key || `dot-${payload.timestamp}`}
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill="#f59e0b"
                          stroke="#78350f"
                          strokeWidth={1}
                        />
                      );
                    }

                    // Render dot for sparse or isolated points so they are always visible
                    if (isSparse) {
                      return (
                        <circle
                          key={key || `dot-${payload.timestamp}`}
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill="#0284c7"
                          stroke="#38bdf8"
                          strokeWidth={1}
                        />
                      );
                    }
                    return null;
                  }}
                  activeDot={{
                    r: 4.5,
                    stroke: '#38bdf8',
                    strokeWidth: 2,
                    fill: '#0284c7',
                  }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};


