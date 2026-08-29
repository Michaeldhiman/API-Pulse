import React from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

const FOOTER_LINKS = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Dashboard', href: '/dashboard' },
  ],
  Resources: [
    { label: 'Documentation', href: '#' },
    { label: 'API Reference', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  Legal: [
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
  ],
};

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800/60 bg-[#080c15]" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded" aria-label="API Pulse home">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold tracking-tight text-white">
                API <span className="text-sky-400">Pulse</span>
              </span>
            </Link>
            <p className="text-[12px] text-slate-500 leading-relaxed max-w-[180px]">
              API health checks, latency monitoring, and automated incident alerts.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-4">
                {category}
              </p>
              <ul className="space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    {href.startsWith('/') || href.startsWith('#') ? (
                      href.startsWith('/') ? (
                        <Link
                          to={href}
                          className="text-[12px] text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus-visible:text-sky-400"
                        >
                          {label}
                        </Link>
                      ) : (
                        <a
                          href={href}
                          className="text-[12px] text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus-visible:text-sky-400"
                          onClick={(e) => {
                            const el = document.querySelector(href);
                            if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
                          }}
                        >
                          {label}
                        </a>
                      )
                    ) : (
                      <span className="text-[12px] text-slate-600 cursor-default">{label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-slate-600 font-mono">
            © {currentYear} API Pulse. Built for developers.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Monitoring active</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
