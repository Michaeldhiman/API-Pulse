import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { useToastStore } from '../stores/toastStore.js';
import {
  Activity,
  LogOut,
  Plus,
  Menu,
  Trash2,
  AlertTriangle,
  ChevronDown,
  User,
  Shield,
  X,
} from 'lucide-react';
import { Button } from './ui/Button.jsx';

export const Navbar = ({ onOpenAddModal, onToggleMobileSidebar }) => {
  const { user, logout, deleteAccount } = useAuthStore();
  const toast = useToastStore();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    setIsDeleting(true);
    try {
      await deleteAccount();
      setShowDeleteModal(false);
      toast.success('Account Deleted', 'Your account and all monitored data have been removed.');
      navigate('/register');
    } catch (err) {
      toast.error('Failed to delete account', err.message);
      setIsDeleting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-800/80 bg-[#090d16]/90 px-4 sm:px-6 backdrop-blur-md">
      {/* Brand & Mobile Menu */}
      <div className="flex items-center gap-3">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <Link to="/dashboard" className="flex items-center gap-2.5 group focus:outline-none">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 group-hover:bg-sky-500/20 transition-colors">
            <Activity className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-white">API Pulse</span>
            <span className="hidden sm:inline-flex items-center rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700/60">
              v1.0
            </span>
          </div>
        </Link>
      </div>

      {/* Action Buttons & User Profile */}
      <div className="flex items-center gap-3">
        {onOpenAddModal && (
          <Button
            onClick={onOpenAddModal}
            size="sm"
            icon={Plus}
            className="shadow-sm font-medium"
          >
            <span className="hidden xs:inline">Add Endpoint</span>
            <span className="xs:hidden">Add</span>
          </Button>
        )}

        <div className="h-4 w-px bg-slate-800 hidden sm:block" />

        {/* User Dropdown Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-slate-900/80 border border-transparent hover:border-slate-800 transition-all focus:outline-none"
            aria-expanded={isMenuOpen}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800/90 border border-slate-700/80 text-sky-400 text-[11px] font-bold font-mono">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'D'}
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-semibold text-slate-200">{user?.name || 'Developer'}</p>
              <p className="text-[10px] text-slate-500 font-mono truncate max-w-[130px]">
                {user?.email || 'dev@apipulse.io'}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200" />
          </button>

          {/* Dropdown Menu Popup */}
          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-[#0d131f] p-1.5 shadow-2xl backdrop-blur-md text-xs animate-fade-in z-50">
              <div className="px-3 py-2 border-b border-slate-800/80">
                <p className="font-semibold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-400 font-mono truncate">{user?.email}</p>
              </div>

              <div className="py-1 space-y-0.5">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors text-left"
                >
                  <LogOut className="h-4 w-4 text-slate-400" />
                  <span>Sign out</span>
                </button>

                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    setConfirmText('');
                    setShowDeleteModal(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors text-left"
                >
                  <Trash2 className="h-4 w-4 text-rose-400" />
                  <span>Delete Account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
            <div className="relative w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#0d131f] p-6 space-y-4 shadow-2xl animate-fade-in my-auto">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 text-rose-400">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Delete Account</h4>
                    <p className="text-xs text-rose-300 font-mono">Permanent & Irreversible</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <p>
                  Are you sure you want to delete your account (<strong className="text-white font-mono">{user?.email}</strong>)?
                </p>
                <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-rose-300 text-[11px] space-y-1">
                  <p className="font-semibold text-rose-400">This action will immediately delete:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                    <li>All your monitored API endpoints</li>
                    <li>All historical latency logs & telemetry metrics</li>
                    <li>All incident history and active email alert configs</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="block text-xs text-slate-300">
                  Type <span className="font-mono font-bold text-rose-400">DELETE</span> to confirm:
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white placeholder-slate-600 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleDeleteAccount}
                  disabled={confirmText !== 'DELETE' || isDeleting}
                  isLoading={isDeleting}
                >
                  Permanently Delete Account
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};

