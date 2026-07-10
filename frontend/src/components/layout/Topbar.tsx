import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell, LogOut, ChevronDown, Trash2, CheckCheck, Cpu, Download, Upload, Wrench, Brain, Info } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore, AppNotification, NotifType } from '@/store/notificationStore';
import { logout } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

interface TopbarProps {
  onMenuToggle: () => void;
  title?: string;
}

// ─── Notification type → icon/color ─────────────────────────────────────────

function notifMeta(type: NotifType): { icon: React.ReactNode; color: string } {
  switch (type) {
    case 'troubleshoot': return { icon: <Wrench size={14} />, color: 'text-primary bg-primary/10 border-primary/20' };
    case 'export':       return { icon: <Download size={14} />, color: 'text-success bg-success/10 border-success/20' };
    case 'import':       return { icon: <Upload size={14} />, color: 'text-accent bg-accent/10 border-accent/20' };
    case 'prediction':   return { icon: <Brain size={14} />, color: 'text-success bg-success/10 border-success/20' };
    case 'device':       return { icon: <Cpu size={14} />, color: 'text-primary bg-primary/10 border-primary/20' };
    case 'warning':      return { icon: <Bell size={14} />, color: 'text-danger bg-danger/10 border-danger/20' };
    default:             return { icon: <Info size={14} />, color: 'text-white/60 bg-white/5 border-white/10' };
  }
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ─── Single notification row ─────────────────────────────────────────────────

function NotifRow({ notif, onRead }: { notif: AppNotification; onRead: (id: string) => void }) {
  const meta = notifMeta(notif.type);
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer
        ${notif.read ? 'opacity-50' : 'hover:bg-white/5'}
        ${meta.color}`}
      onClick={() => onRead(notif.id)}
    >
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border ${meta.color}`}>
        {meta.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-white text-xs font-semibold truncate">{notif.title}</p>
          {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
        </div>
        <p className="text-white/50 text-xs mt-0.5 leading-relaxed">{notif.message}</p>
        <p className="text-white/25 text-xs mt-1">{timeAgo(notif.timestamp)}</p>
      </div>
    </motion.div>
  );
}

// ─── Main Topbar ─────────────────────────────────────────────────────────────

export default function Topbar({ onMenuToggle, title }: TopbarProps) {
  const { user }  = useAuthStore();
  const navigate  = useNavigate();
  const [menuOpen, setMenuOpen]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    markAllRead,
    markRead,
    clearAll,
    unreadCount,
  } = useNotificationStore();

  const unread = unreadCount();

  // Close notification dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Failed to logout');
    }
  };

  return (
    <header
      className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-6"
      style={{ background: 'rgba(11, 17, 32, 0.8)', backdropFilter: 'blur(12px)' }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
        >
          <Menu size={20} />
        </button>
        {title && (
          <h2 className="text-white font-semibold text-lg hidden sm:block">{title}</h2>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* ── Notification Bell ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setNotifOpen(p => !p); setMenuOpen(false); }}
            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-danger rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden"
                style={{ background: 'rgba(11, 17, 32, 0.97)', backdropFilter: 'blur(20px)' }}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <Bell size={15} className="text-primary" />
                    <span className="text-white font-semibold text-sm">Notifications</span>
                    {unread > 0 && (
                      <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-medium">
                        {unread} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {unread > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-white/40 hover:text-primary transition-colors p-1 rounded-lg hover:bg-primary/10"
                        title="Mark all read"
                      >
                        <CheckCheck size={14} />
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAll}
                        className="text-white/40 hover:text-danger transition-colors p-1 rounded-lg hover:bg-danger/10"
                        title="Clear all"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                        <Bell size={20} className="text-white/20" />
                      </div>
                      <p className="text-white/40 text-sm font-medium">No notifications yet</p>
                      <p className="text-white/20 text-xs mt-1">
                        Actions like troubleshooting, imports, exports and predictions will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="p-2 space-y-1.5">
                      {notifications.map(n => (
                        <NotifRow key={n.id} notif={n} onRead={markRead} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                  <div className="px-4 py-2 border-t border-white/5 text-center">
                    <p className="text-white/25 text-xs">{notifications.length} total events stored</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── User avatar + dropdown ── */}
        <div className="relative">
          <button
            onClick={() => { setMenuOpen(p => !p); setNotifOpen(false); }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-all"
          >
            <img
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=3B82F6&color=fff`}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover border border-white/10"
            />
            <div className="hidden sm:block text-left">
              <p className="text-white text-sm font-medium leading-none">{user?.name}</p>
              <p className="text-white/40 text-xs capitalize mt-0.5">{user?.role}</p>
            </div>
            <ChevronDown size={14} className="text-white/40 hidden sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div
                className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 shadow-2xl z-50 overflow-hidden"
                style={{ background: 'rgba(11, 17, 32, 0.95)', backdropFilter: 'blur(16px)' }}
              >
                <div className="p-2">
                  <div className="px-3 py-2 border-b border-white/5 mb-1 sm:hidden">
                    <p className="text-white text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-white/40 text-xs capitalize">{user?.role}</p>
                  </div>
                  <button
                    onClick={() => { setMenuOpen(false); navigate('/settings'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm"
                  >
                    Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-sm font-medium"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
