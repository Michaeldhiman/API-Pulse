import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Terminal } from 'lucide-react';

const CONFIG_LINES = [
  { key: 'endpoint', value: '"https://api.example.com/health"', color: 'text-sky-300' },
  { key: 'method', value: '"GET"', color: 'text-amber-300' },
  { key: 'interval', value: '60', color: 'text-emerald-300', comment: '  # seconds' },
  { key: 'timeout', value: '5000', color: 'text-emerald-300', comment: '  # milliseconds' },
  { key: 'expected_status', value: '200', color: 'text-emerald-300' },
  { key: 'alert_on_failure', value: 'true', color: 'text-purple-300' },
  { key: 'status', value: '"● monitoring"', color: 'text-emerald-400' },
];

export const DeveloperSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();
  const [visibleLines, setVisibleLines] = useState(shouldReduceMotion ? CONFIG_LINES.length : 0);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    if (!inView || shouldReduceMotion) {
      setVisibleLines(CONFIG_LINES.length);
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setVisibleLines(i);
      if (i >= CONFIG_LINES.length) clearInterval(timer);
    }, 180);
    return () => clearInterval(timer);
  }, [inView, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const blink = setInterval(() => setShowCursor((c) => !c), 530);
    return () => clearInterval(blink);
  }, [shouldReduceMotion]);

  return (
    <section
      ref={ref}
      className="py-24"
      aria-labelledby="developer-headline"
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
              Developer First
            </p>
            <h2
              id="developer-headline"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-6"
            >
              Built for developers.
              <br />
              <span className="text-sky-400">Simple to configure.</span>
            </h2>
            <p className="text-[14px] text-slate-400 leading-relaxed mb-8 max-w-lg">
              No complex dashboards to wrestle with. No unnecessary abstractions.
              Add an endpoint, configure your check interval, and you're monitoring.
              Powerful enough to trust. Simple enough to understand.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { label: 'Easy setup', body: 'Add your first endpoint in under a minute' },
                { label: 'Clear data', body: 'Status, latency, and uptime — no noise' },
                { label: 'Honest alerts', body: 'Alerts that are specific and actionable' },
                { label: 'Incident history', body: 'Every failure recorded and timestamped' },
              ].map(({ label, body }) => (
                <div key={label} className="rounded-lg border border-slate-800/60 bg-[#0d1424]/60 p-3.5">
                  <p className="text-[12px] font-semibold text-slate-200 mb-1">{label}</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>

            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-400 active:bg-sky-600 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
            >
              Start Monitoring Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Right: config code block */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-xl border border-slate-700/60 bg-[#0b1019] shadow-xl shadow-black/50 overflow-hidden">
              {/* Terminal header */}
              <div className="flex items-center gap-3 border-b border-slate-800/80 px-4 py-3 bg-[#0d1220]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <Terminal className="h-3 w-3" aria-hidden="true" />
                  <span className="font-mono">endpoint.config</span>
                </div>
              </div>

              {/* Code */}
              <div className="px-5 py-5 font-mono text-[12px] leading-[1.9]" aria-label="Endpoint configuration example">
                <div className="text-slate-500">{`{`}</div>
                {CONFIG_LINES.map((line, i) => (
                  <div
                    key={line.key}
                    className={`pl-4 transition-opacity duration-200 ${i < visibleLines ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden={i >= visibleLines}
                  >
                    <span className="text-slate-400">{`"${line.key}"`}</span>
                    <span className="text-slate-600">{`: `}</span>
                    <span className={line.color}>{line.value}</span>
                    {i < CONFIG_LINES.length - 1 && <span className="text-slate-700">,</span>}
                    {line.comment && <span className="text-slate-600">{line.comment}</span>}
                    {i === visibleLines - 1 && visibleLines < CONFIG_LINES.length && (
                      <span className={`ml-0.5 ${showCursor ? 'opacity-100' : 'opacity-0'} text-sky-400 transition-opacity`} aria-hidden="true">▌</span>
                    )}
                  </div>
                ))}
                {visibleLines >= CONFIG_LINES.length && (
                  <div className="text-slate-500">
                    {`}`}
                    <span className={`ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'} text-sky-400 transition-opacity`} aria-hidden="true">▌</span>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800/60 px-4 py-2 bg-slate-900/20 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] text-emerald-400">Monitoring active</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
