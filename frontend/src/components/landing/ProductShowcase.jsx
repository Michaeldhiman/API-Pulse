import React, { useState, useRef } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';

const TIME_RANGES = ['1H', '6H', '24H', '7D', '30D'];

const CHART_DATA = {
  '1H': [142, 138, 145, 137, 151, 139, 144, 148, 142, 137, 143, 140],
  '6H': [155, 142, 138, 165, 148, 142, 137, 159, 144, 138, 150, 142],
  '24H': [160, 145, 170, 138, 155, 148, 165, 142, 158, 145, 162, 148],
  '7D': [180, 155, 165, 148, 172, 158, 145, 168, 155, 162, 150, 158],
  '30D': [190, 165, 180, 155, 185, 170, 160, 175, 165, 170, 158, 165],
};

const UPTIME_DATA = {
  '1H': '100%',
  '6H': '100%',
  '24H': '99.98%',
  '7D': '99.91%',
  '30D': '99.87%',
};

function MiniLineChart({ data, rangeKey }) {
  const width = 340;
  const height = 80;
  const pad = 8;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return [x, y];
  });

  const polyline = points.map(([x, y]) => `${x},${y}`).join(' ');
  const areaPath = `M${points.map(([x, y]) => `${x},${y}`).join(' L')} L${width - pad},${height} L${pad},${height} Z`;

  return (
    <AnimatePresence mode="wait">
      <motion.svg
        key={rangeKey}
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <defs>
          <linearGradient id="showcaseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#showcaseGrad)" />
        <polyline
          points={polyline}
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" fill="#0ea5e9" opacity="0.5" />
        ))}
      </motion.svg>
    </AnimatePresence>
  );
}

export const ProductShowcase = () => {
  const [activeRange, setActiveRange] = useState('24H');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  const data = CHART_DATA[activeRange];
  const avgLatency = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
  const maxLatency = Math.max(...data);
  const minLatency = Math.min(...data);

  return (
    <section
      ref={ref}
      className="py-24 relative"
      aria-labelledby="showcase-headline"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 80%, rgba(14,165,233,0.04) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <motion.h2
            id="showcase-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Everything you need to understand{' '}
            <span className="text-sky-400">API health.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="mt-4 text-[14px] text-slate-400 max-w-lg mx-auto"
          >
            Latency trends, uptime history, and incident timelines — all in one place.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-slate-700/60 bg-[#0d1424] shadow-2xl shadow-black/50 overflow-hidden max-w-4xl mx-auto"
          role="img"
          aria-label="Product showcase — response time chart with time range selector"
        >
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-3">
            <div>
              <p className="text-[12px] font-semibold text-slate-200">api.example.com/health</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-emerald-400 font-mono">Operational</span>
              </div>
            </div>

            {/* Time range selector */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/50 p-1" role="group" aria-label="Time range selector">
              {TIME_RANGES.map((r) => (
                <button
                  key={r}
                  onClick={() => setActiveRange(r)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 ${
                    activeRange === r
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  aria-pressed={activeRange === r}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-px bg-slate-800/30">
            {[
              { label: 'Avg Latency', value: `${avgLatency}ms`, color: 'text-sky-400' },
              { label: 'Min Latency', value: `${minLatency}ms`, color: 'text-emerald-400' },
              { label: 'Max Latency', value: `${maxLatency}ms`, color: 'text-amber-400' },
              { label: 'Uptime', value: UPTIME_DATA[activeRange], color: 'text-emerald-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-[#0d1424] px-4 py-3">
                <p className="text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-wide">{label}</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${activeRange}-${label}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className={`font-mono text-base font-semibold ${color}`}
                  >
                    {value}
                  </motion.p>
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Chart area */}
          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] text-slate-500 font-mono">Response Time (ms)</span>
              <span className="text-[10px] text-slate-600 font-mono">{activeRange} view</span>
            </div>
            <div className="h-20 w-full">
              <MiniLineChart data={data} rangeKey={activeRange} />
            </div>
            {/* Y-axis hint labels */}
            <div className="flex justify-between mt-1">
              {data.filter((_, i) => i % 4 === 0).map((_, i) => (
                <span key={i} className="text-[9px] text-slate-700 font-mono">{i * 4}h</span>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/60 bg-slate-900/20 px-5 py-2.5">
            <p className="text-[10px] text-slate-600 font-mono text-center">
              Simulated chart data — product visualization
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
