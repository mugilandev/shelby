import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Cpu, Brain, BarChart3, FileText,
  Settings, User, LogOut, Shield, X, Zap
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { logout } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { useLanguageStore } from '@/store/languageStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard',   icon: LayoutDashboard, key: 'nav.dashboard'   },
  { to: '/devices',     icon: Cpu,             key: 'nav.devices'     },
  { to: '/predictions', icon: Brain,           key: 'nav.predictions' },
  { to: '/analytics',  icon: BarChart3,        key: 'nav.analytics'   },
  { to: '/reports',    icon: FileText,         key: 'nav.reports'     },
] as const;

const BOTTOM_ITEMS = [
  { to: '/settings', icon: Settings, key: 'nav.settings' },
  { to: '/profile',  icon: User,     key: 'nav.profile'  },
] as const;

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuthStore();
  const { t }    = useLanguageStore();
  const navigate = useNavigate();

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
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed left-0 top-0 h-full w-64 z-40 lg:translate-x-0 lg:static lg:z-auto"
        style={{ background: 'linear-gradient(180deg, #0B1120 0%, #050816 100%)' }}
      >
        <div className="flex flex-col h-full border-r border-white/5">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <NavLink to="/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                <Zap size={18} className="text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-lg leading-none">PredictX</h1>
                <p className="text-white/40 text-xs font-medium">AI Platform</p>
              </div>
            </NavLink>
            <button onClick={onClose} className="lg:hidden text-white/40 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(({ to, icon: Icon, key }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/20 shadow-sm shadow-primary/10'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={cn(
                        'transition-colors',
                        isActive ? 'text-primary' : 'text-white/40 group-hover:text-white/70'
                      )}
                    />
                    {t(key)}
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}

            {/* Admin link for superadmin */}
            {user?.role === 'superadmin' && (
              <NavLink
                to="/admin"
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group mt-4',
                    isActive
                      ? 'bg-accent/15 text-accent border border-accent/20'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Shield size={18} className={isActive ? 'text-accent' : 'text-white/40 group-hover:text-white/70'} />
                    {t('nav.admin')}
                    <span className="ml-auto text-xs bg-accent/20 text-accent px-1.5 py-0.5 rounded-full">SA</span>
                  </>
                )}
              </NavLink>
            )}
          </nav>

          {/* Bottom section */}
          <div className="p-4 border-t border-white/5 space-y-1">
            {BOTTOM_ITEMS.map(({ to, icon: Icon, key }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/20'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  )
                }
              >
                <Icon size={18} className="text-white/40 group-hover:text-white/70 transition-colors" />
                {t(key)}
              </NavLink>
            ))}

            {/* User info */}
            <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-2.5">
                <img
                  src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=3B82F6&color=fff`}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{user?.name}</p>
                  <p className="text-white/40 text-xs capitalize">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="mt-2 w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/40 hover:text-danger hover:bg-danger/10 transition-all text-xs font-medium"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
