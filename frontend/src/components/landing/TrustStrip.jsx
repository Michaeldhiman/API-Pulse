import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';

const CAPABILITIES = [
  'Real-time monitoring',
  'Automated health checks',
  'Incident detection',
  'Response-time tracking',
  'Email alerts',
  'Uptime history',
  'HTTP status codes',
];

export const TrustStrip = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      className="relative border-y border-slate-800/60 bg-[#0a0f1c]/60 py-4 overflow-hidden"
      aria-label="Product capabilities"
    >
      {/* Left / Right fades */}
      <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, #090d16, transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, #090d16, transparent)' }} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
        className="flex items-center gap-6 overflow-x-auto scrollbar-hide px-8 md:justify-center"
      >
        {CAPABILITIES.map((cap, i) => (
          <motion.div
            key={cap}
            initial={{ opacity: 0, y: 6 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: shouldReduceMotion ? 0 : i * 0.06, duration: 0.4 }}
            className="flex items-center gap-2 shrink-0"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
            <span className="text-[12px] text-slate-400 whitespace-nowrap">{cap}</span>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};
