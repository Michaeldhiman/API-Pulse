import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, ShieldCheck, Zap, X } from 'lucide-react';

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/incidents', label: 'Incidents & Alerts', icon: AlertTriangle },
  ];

  const content = (
    <div className="flex h-full flex-col justify-between p-4 text-xs">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
            Platform
          </span>
          {isMobileOpen && (
            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-slate-400 hover:text-white md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-lg px-2.5 py-2 font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-sky-500/10 text-sky-400 font-semibold'
                      : 'text-slate-400 hover:bg-slate-900/80 hover:text-slate-200'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
                  <span>{item.label}</span>
                </div>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* System Status Indicator Card */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/30 p-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 font-medium text-[11px]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-slate-200">Worker Engine</span>
          </div>
          <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
            Active
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-52 shrink-0 border-r border-slate-800/80 bg-[#090d16] md:flex md:flex-col">
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 flex w-64 flex-col bg-[#090d16] border-r border-slate-800 shadow-2xl animate-fade-in">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};

