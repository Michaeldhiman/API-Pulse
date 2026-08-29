import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, RefreshCw } from 'lucide-react';

// Simulated response time data points for the sparkline chart
const generateSparkline = () => {
  const base = [142, 138, 145, 137, 143, 151, 139, 144, 136, 148, 142, 140, 147, 135, 143];
  return base.map((v) => v + Math.round((Math.random() - 0.5) * 12));
};

const RESPONSE_TIMES = [142, 138, 145, 151, 139, 144, 148, 142, 137, 143];

function SparklineChart({ values, shouldReduceMotion }) {
  const width = 220;
  const height = 52;
  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return `${x},${y}`;
  });

  const polyline = points.join(' ');
  const areaPath = `M${points[0]} ${points.join(' L')} L${width - pad},${height} L${pad},${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparkGrad)" />
      <polyline
        points={polyline}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Live dot at end */}
      <circle
        cx={width - pad}
        cy={points[points.length - 1].split(',')[1]}
        r="3"
        fill="#0ea5e9"
        className={shouldReduceMotion ? '' : 'animate-pulse'}
      />
    </svg>
  );
}

function LiveCheck({ index, visible }) {
  const checks = [
    { time: '18:54:52', status: 200, ms: 142 },
    { time: '18:54:12', status: 200, ms: 138 },
    { time: '18:53:32', status: 200, ms: 145 },
  ];
  const check = checks[index % checks.length];
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={visible ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: 0.1 * index, duration: 0.3 }}
      className="flex items-center gap-2 py-1"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
      <span className="font-mono text-[10px] text-slate-500">{check.time}</span>
      <span className="font-mono text-[10px] text-emerald-400 ml-auto">{check.status} OK</span>
      <span className="font-mono text-[10px] text-slate-400">{check.ms}ms</span>
    </motion.div>
  );
}

export const HeroDashboard = ({ visible }) => {
  const shouldReduceMotion = useReducedMotion();
  const [responseTime, setResponseTime] = useState(142);
  const [secondsAgo, setSecondsAgo] = useState(12);
  const [sparkData, setSparkData] = useState(generateSparkline());
  const [checkCount, setCheckCount] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (shouldReduceMotion) return;
    intervalRef.current = setInterval(() => {
      setResponseTime(RESPONSE_TIMES[Math.floor(Math.random() * RESPONSE_TIMES.length)]);
      setSecondsAgo((s) => (s >= 60 ? 5 : s + 1));
      setCheckCount((c) => c + 1);
      if (Math.random() > 0.7) {
        setSparkData(generateSparkline());
      }
    }, 2800);
    return () => clearInterval(intervalRef.current);
  }, [shouldReduceMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={visible ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-lg mx-auto"
      role="img"
      aria-label="API Pulse dashboard preview showing live API health monitoring"
    >
      {/* Subtle outer glow */}
      <div className="absolute -inset-1 rounded-2xl bg-sky-500/5 blur-xl" aria-hidden="true" />

      <div className="relative rounded-xl border border-slate-700/60 bg-[#0d1424] shadow-2xl shadow-black/50 overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-sky-400" />
            <span className="text-[11px] font-semibold text-slate-300 tracking-wide">API Health</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-[10px] text-emerald-400 font-semibold">LIVE</span>
          </div>
        </div>

        {/* Main status row */}
        <div className="px-4 py-3 border-b border-slate-800/40">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  UP
                </span>
                <span className="font-mono text-[10px] text-slate-500">GET</span>
              </div>
              <p className="font-mono text-[11px] text-slate-300">api.example.com/health</p>
            </div>
            <RefreshCw className={`h-3 w-3 text-slate-600 mt-1 ${shouldReduceMotion ? '' : 'animate-spin'}`} style={{ animationDuration: '3s' }} />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 mt-3">
            {[
              { label: 'Uptime', value: '99.98%', color: 'text-emerald-400' },
              { label: 'Response', value: `${responseTime}ms`, color: 'text-sky-400' },
              { label: 'Checks/min', value: '24', color: 'text-slate-300' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg bg-slate-900/60 px-2.5 py-2 border border-slate-800/60">
                <p className={`font-mono text-[13px] font-semibold ${stat.color}`}>{stat.value}</p>
                <p className="text-[9px] text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sparkline chart */}
        <div className="px-4 py-3 border-b border-slate-800/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-500 font-mono">Response Time (ms)</span>
            <span className="text-[10px] text-slate-500 font-mono">Last 30 min</span>
          </div>
          <SparklineChart values={sparkData} shouldReduceMotion={shouldReduceMotion} />
        </div>

        {/* Recent checks */}
        <div className="px-4 py-3">
          <p className="text-[10px] text-slate-500 font-mono mb-1.5">Recent Checks</p>
          {[0, 1, 2].map((i) => (
            <LiveCheck key={i} index={i} visible={visible} />
          ))}
        </div>

        {/* Bottom status bar */}
        <div className="border-t border-slate-800/60 bg-emerald-500/5 px-4 py-2 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-[10px] text-emerald-400 font-medium">All systems operational</span>
          <span className="text-[10px] text-slate-500 ml-auto font-mono">
            Last check: {secondsAgo}s ago
          </span>
        </div>
      </div>
    </motion.div>
  );
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

const TYPEWRITER_PHRASES = [
  'Before your users do.',
  'Before outages hurt revenue.',
  'Before customer trust drops.',
  'With sub-second precision.',
  '24/7 with zero false alarms.',
];

function TypewriterHeadline({ shouldReduceMotion }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayText(TYPEWRITER_PHRASES[0]);
      setIsIdle(true);
      return;
    }

    if (isPaused) {
      setIsIdle(true);
      return;
    }

    const currentPhrase = TYPEWRITER_PHRASES[phraseIndex];
    let timer;

    if (!isDeleting) {
      // Typing mode
      if (displayText.length < currentPhrase.length) {
        setIsIdle(false);
        timer = setTimeout(() => {
          setDisplayText(currentPhrase.slice(0, displayText.length + 1));
        }, 70);
      } else {
        // Pause at complete phrase so user can read
        setIsIdle(true);
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 2200);
      }
    } else {
      // Deleting / Backspacing mode
      if (displayText.length > 0) {
        setIsIdle(false);
        timer = setTimeout(() => {
          setDisplayText(currentPhrase.slice(0, displayText.length - 1));
        }, 35);
      } else {
        // Move to next phrase
        setIsIdle(true);
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_PHRASES.length);
        timer = setTimeout(() => {}, 300);
      }
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, phraseIndex, isPaused, shouldReduceMotion]);

  const handleInteractiveClick = () => {
    // Click or tap to instantly cycle to next phrase
    setIsDeleting(false);
    setDisplayText('');
    setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_PHRASES.length);
  };

  return (
    <span
      className="relative cursor-pointer select-none group text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 font-extrabold drop-shadow-[0_0_24px_rgba(14,165,233,0.25)]"
      onClick={handleInteractiveClick}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      title="Click to cycle phrases"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteractiveClick();
        }
      }}
    >
      {displayText}
      {/* Dynamic Cursor embedded directly at the tip of the typed text stream */}
      <span
        aria-hidden="true"
        className={`inline-block w-[3px] sm:w-[4px] h-[0.85em] ml-1 rounded-sm bg-cyan-400 align-baseline shadow-[0_0_12px_#38bdf8] ${
          isIdle ? 'animate-cursor-blink' : 'opacity-100'
        }`}
      />
    </span>
  );
}

export const Hero = () => {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-20 pb-16"
      aria-labelledby="hero-headline"
    >
      {/* Background: subtle dot grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(148,163,184,0.06) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />
      {/* Faint radial spotlight */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse at center top, rgba(14,165,233,0.07) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={mounted ? 'visible' : 'hidden'}
            className="flex flex-col items-start"
          >
            {/* Eyebrow */}
            <motion.div variants={shouldReduceMotion ? {} : itemVariants}>
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/8 px-3 py-1 text-[11px] font-semibold tracking-widest text-sky-400 uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className={`absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sky-400" />
                </span>
                Real-Time API Monitoring
              </span>
            </motion.div>

            {/* Headline with clean 2-line structure */}
            <motion.h1
              id="hero-headline"
              variants={shouldReduceMotion ? {} : itemVariants}
              className="mt-5 text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.12]"
            >
              <span className="block text-slate-100">Know when your APIs break.</span>
              <span className="block mt-1 sm:mt-2 min-h-[1.25em]">
                <TypewriterHeadline shouldReduceMotion={shouldReduceMotion} />
              </span>
            </motion.h1>

            {/* Sub-copy */}
            <motion.p
              variants={shouldReduceMotion ? {} : itemVariants}
              className="mt-5 text-[15px] text-slate-400 leading-relaxed max-w-xl"
            >
              Monitor uptime, response times, failures, and incidents from one
              focused dashboard. Get alerted the moment something changes.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={shouldReduceMotion ? {} : itemVariants}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-400 active:bg-sky-600 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
              >
                Start Monitoring Free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-transparent px-5 py-2.5 text-sm font-semibold text-slate-300 hover:border-slate-600 hover:text-white hover:bg-slate-800/40 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/40"
              >
                View Demo →
              </Link>
            </motion.div>

            {/* Microcopy */}
            <motion.p
              variants={shouldReduceMotion ? {} : itemVariants}
              className="mt-4 text-[11px] text-slate-500"
            >
              Free to start. No credit card required.
            </motion.p>
          </motion.div>

          {/* Right: live dashboard mockup */}
          <div className="flex justify-center lg:justify-end">
            <HeroDashboard visible={mounted} />
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'linear-gradient(to bottom, transparent, #090d16)' }}
      />
    </section>
  );
};
