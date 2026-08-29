import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Clock, Wifi, Hash, CheckCircle2 } from 'lucide-react';

const MINI_CHART = [142, 138, 145, 137, 143, 151, 139, 144, 148, 142, 140, 147, 135, 143, 142];

function SmallSparkline() {
  const width = 180;
  const height = 40;
  const pad = 4;
  const min = Math.min(...MINI_CHART);
  const max = Math.max(...MINI_CHART);
  const range = max - min || 1;

  const points = MINI_CHART.map((v, i) => {
    const x = pad + (i / (MINI_CHART.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return `${x},${y}`;
  });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id="monGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M${points[0]} ${points.map((p) => `L${p}`).join(' ')} L${width - pad},${height} L${pad},${height} Z`}
        fill="url(#monGrad)"
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const METRICS = [
  { icon: CheckCircle2, label: 'Status', value: '● UP', valueClass: 'text-emerald-400', iconClass: 'text-emerald-400' },
  { icon: Clock, label: 'Response Time', value: '142 ms', valueClass: 'text-sky-400', iconClass: 'text-sky-400' },
  { icon: Wifi, label: 'Uptime', value: '99.98%', valueClass: 'text-emerald-400', iconClass: 'text-emerald-400' },
  { icon: Clock, label: 'Last Check', value: '12s ago', valueClass: 'text-slate-300', iconClass: 'text-slate-400' },
  { icon: Hash, label: 'HTTP Status', value: '200 OK', valueClass: 'text-emerald-400', iconClass: 'text-slate-400' },
];

export const MonitoringSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      className="py-24"
      aria-labelledby="monitoring-headline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3">
              Deep Monitoring
            </p>
            <h2
              id="monitoring-headline"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-6"
            >
              From{' '}
              <span className="text-slate-400 italic">"Is it down?"</span>
              <br />
              to{' '}
              <span className="text-sky-400">"Why is it slow?"</span>
            </h2>
            <p className="text-[14px] text-slate-400 leading-relaxed mb-8 max-w-lg">
              API Pulse tracks more than just uptime. See response times, HTTP status
              codes, check history, and latency trends — so you understand the root
              cause, not just the symptom.
            </p>

            <ul className="space-y-3">
              {[
                'Know exactly when latency started climbing',
                'Distinguish timeouts from error responses',
                'Track recovery time after an incident',
                'See check-by-check history for any endpoint',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right: metrics panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-xl border border-slate-700/60 bg-[#0d1424] shadow-xl shadow-black/40 overflow-hidden">
              {/* Header */}
              <div className="border-b border-slate-800/80 px-5 py-3 flex items-center justify-between">
                <p className="font-mono text-[11px] text-slate-400">api.example.com/health</p>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  MONITORING
                </span>
              </div>

              {/* Metrics grid */}
              <div className="divide-y divide-slate-800/60">
                {METRICS.map((m, i) => (
                  <motion.div
                    key={m.label}
                    initial={{ opacity: 0, x: 10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.25 + i * 0.07 }}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <m.icon className={`h-3.5 w-3.5 ${m.iconClass}`} aria-hidden="true" />
                      <span className="text-[12px] text-slate-400">{m.label}</span>
                    </div>
                    <span className={`font-mono text-[12px] font-semibold ${m.valueClass}`}>
                      {m.value}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Sparkline */}
              <div className="border-t border-slate-800/60 px-5 py-4 bg-slate-900/20">
                <p className="text-[10px] text-slate-500 font-mono mb-2">Latency — last 30 checks</p>
                <SmallSparkline />
              </div>

              <div className="border-t border-slate-800/60 px-5 py-2 bg-slate-900/30">
                <p className="text-[10px] text-slate-600 font-mono text-center">Visualization — demo data</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
