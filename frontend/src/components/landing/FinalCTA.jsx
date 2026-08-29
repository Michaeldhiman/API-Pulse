import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// Background sparkline - subtle animated graph
const BG_POINTS = [
  [0, 70], [80, 60], [160, 65], [240, 55], [320, 62],
  [400, 50], [480, 58], [560, 48], [640, 55], [720, 45],
  [800, 52], [880, 42], [960, 50], [1040, 40], [1120, 48],
];

function BackgroundGraph() {
  const shouldReduceMotion = useReducedMotion();
  const polyline = BG_POINTS.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `M${BG_POINTS.map(([x, y]) => `${x},${y}`).join(' L')} L1120,100 L0,100 Z`;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 1120 100"
        preserveAspectRatio="none"
        className="w-full h-full opacity-[0.06]"
      >
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="1" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#bgGrad)" />
        <polyline
          points={polyline}
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export const FinalCTA = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      className="relative py-32 overflow-hidden border-t border-slate-800/60"
      aria-labelledby="finalcta-headline"
    >
      <BackgroundGraph />

      {/* Radial fade center */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(14,165,233,0.06) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Status indicator */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="text-[11px] font-semibold text-emerald-400 tracking-wide">
                All systems operational
              </span>
            </div>
          </div>

          <h2
            id="finalcta-headline"
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight mb-5"
          >
            Stop finding out about outages
            <br />
            <span className="text-sky-400">from your users.</span>
          </h2>
          <p className="text-[15px] text-slate-400 leading-relaxed mb-10 max-w-xl mx-auto">
            Start monitoring your APIs and know the moment something changes.
            Spend less time firefighting. Ship with confidence.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-sky-500 px-7 py-3 text-[15px] font-semibold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-400 active:bg-sky-600 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
            >
              Start Monitoring Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-transparent px-7 py-3 text-[15px] font-semibold text-slate-300 hover:border-slate-600 hover:text-white hover:bg-slate-800/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/40"
            >
              View Dashboard →
            </Link>
          </div>

          <p className="mt-5 text-[12px] text-slate-600">
            Free to start · No credit card required
          </p>
        </motion.div>
      </div>
    </section>
  );
};
