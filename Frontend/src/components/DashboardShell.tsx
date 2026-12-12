import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bell,
  Home,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { CampusNotification, CampusUser } from '../types/maintenance';
import { BrandLogo } from './BrandLogo';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
}

interface DashboardShellProps {
  portalTitle: string;
  portalSubtitle: string;
  user: CampusUser;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchPlaceholder?: string;
  notifications: CampusNotification[];
  onMarkNotificationsRead: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  isConnected: boolean;
  lastSyncedAt: Date | null;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  portalTitle,
  portalSubtitle,
  user,
  navItems,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search by location, description, or ID...',
  notifications,
  onMarkNotificationsRead,
  onRefresh,
  refreshing,
  isConnected,
  lastSyncedAt,
  primaryAction,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleToggleNotif = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0B1930] via-[#102340] to-[#142B4A] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link to="/" className="focus:outline-none">
          <BrandLogo variant="full" theme="dark" size="md" showTagline />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          {user.role === 'staff' ? 'Operations Console' : 'Student Portal'}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                setMobileMenuOpen(false);
              }}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-[#16A6A1] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-white' : 'text-slate-400 group-hover:text-[#E5F6F4]'
                  }`}
                />
                {item.label}
              </span>
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-white/10 text-[#E5F6F4]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live API status card */}
      <div className="mx-3 mb-3 rounded-xl border border-white/10 bg-white/5 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            Backend Sync
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isConnected
                ? 'bg-[#22966B]/20 text-[#86EFAC]'
                : 'bg-[#D9534F]/20 text-[#FCA5A5]'
            }`}
          >
            {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isConnected ? 'Connected' : 'Offline'}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">
          {lastSyncedAt
            ? `Last synced at ${lastSyncedAt.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}`
            : 'Connecting to CampusCare API...'}
        </p>
      </div>

      {/* Portal links & sign out */}
      <div className="space-y-1 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() =>
            navigate(
              user.role === 'staff'
                ? '/login?role=student&logout=1'
                : '/login?role=staff&logout=1'
            )
          }
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeftRight className="h-4 w-4 text-[#16A6A1]" />
          Sign in as {user.role === 'staff' ? 'Student' : 'Faculty / Staff'}
        </button>
        <Link
          to="/"
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4 text-slate-400" />
          CampusCare Home
        </Link>
        <button
          type="button"
          onClick={() => navigate('/login?logout=1')}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/15 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#172B4D]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex bg-[#0B1930]/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="h-full w-72" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-[#142B4A] hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#142B4A] sm:text-xl">
                  {portalTitle}
                </h1>
                <p className="text-xs text-[#718096]">{portalSubtitle}</p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3">
              <div className="relative hidden w-full max-w-xs md:block">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#718096]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F7FA] py-2 pl-9 pr-3 text-xs text-[#172B4D] placeholder:text-[#718096] focus:border-[#16A6A1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
                />
              </div>

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                title="Refresh from CampusCare backend"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#142B4A] transition hover:border-[#16A6A1] hover:bg-[#E5F6F4]/50 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#16A6A1]' : ''}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>

              {/* Notification Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleToggleNotif}
                  className="relative rounded-xl border border-slate-200 bg-white p-2 text-[#142B4A] transition hover:border-[#16A6A1] hover:bg-[#E5F6F4]/50"
                  aria-label="CampusCare notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D9534F] px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated z-40">
                    <div className="flex items-center justify-between border-b border-slate-100 bg-[#142B4A] px-4 py-3 text-white">
                      <span className="text-xs font-bold">CampusCare Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-slate-300 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-[#718096]">
                          You are all caught up on CampusCare updates.
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div key={n.id} className="px-4 py-3 hover:bg-[#F5F7FA]">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#142B4A]">{n.title}</p>
                              <span className="font-mono text-[10px] text-[#718096]">
                                {n.timestamp}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-[#718096]">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {primaryAction}

              <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 xl:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-white">
                  {user.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-[#142B4A]">{user.name}</p>
                  <p className="text-[11px] text-[#718096]">
                    {user.role === 'staff' ? 'Maintenance Staff' : user.campusId}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="relative mt-3 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#718096]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F7FA] py-2 pl-9 pr-3 text-xs text-[#172B4D] placeholder:text-[#718096] focus:border-[#16A6A1] focus:bg-white focus:outline-none"
            />
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        {/* Branded Dashboard Footer */}
        <footer className="no-print border-t border-slate-200/70 bg-white/60 px-4 py-3 text-center text-xs text-[#718096] sm:px-6 lg:px-8">
          <span className="font-semibold text-[#142B4A]">CampusCare</span> — Smarter Campus. Better
          Living. • Smart Campus Maintenance & Facility Management Platform
        </footer>
      </div>
    </div>
  );
};
