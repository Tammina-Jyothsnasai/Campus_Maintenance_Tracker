import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  MapPin,
  Plus,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { DashboardShell, type NavItem } from '../components/DashboardShell';
import { LoadingScreen } from '../components/LoadingScreen';
import { RequestDetailDrawer } from '../components/RequestDetailDrawer';
import { RequestProgressStepper } from '../components/RequestProgressStepper';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { SubmitRequestForm, SubmitRequestModal } from '../components/SubmitRequestModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMaintenanceRequests } from '../hooks/useMaintenanceRequests';
import type { CreateRequestPayload, MaintenanceRequest, RequestStatus } from '../types/maintenance';
import {
  computeMetrics,
  formatRequestCode,
  inferCategory,
  inferPriority,
} from '../utils/maintenanceHelpers';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const activeUser = user!;

  useEffect(() => {
    document.title = 'Student Portal — CampusCare';
  }, []);

  const {
    requests,
    statusFilter,
    setStatusFilter,
    loading,
    refreshing,
    error,
    lastSyncedAt,
    notifications,
    markAllNotificationsRead,
    refresh,
    reload,
    createRequest,
  } = useMaintenanceRequests('all');

  const [activeTab, setActiveTab] = useState<'overview' | 'submit' | 'requests' | 'locations'>(
    'overview'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);

  const metrics = useMemo(() => computeMetrics(requests), [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (!q) return true;
      return (
        req.location.toLowerCase().includes(q) ||
        req.description.toLowerCase().includes(q) ||
        formatRequestCode(req.request_id).toLowerCase().includes(q) ||
        String(req.request_id).includes(q)
      );
    });
  }, [requests, searchQuery]);

  const handleCreate = async (payload: CreateRequestPayload) => {
    const created = await createRequest({
      ...payload,
      reported_by_user_id: activeUser.user_id,
    });
    pushToast({
      title: `Request ${formatRequestCode(created.request_id)} Submitted`,
      description: `Logged for ${created.location}. Staff have been notified.`,
      variant: 'success',
    });
    return created;
  };

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'submit', label: 'Report Issue', icon: Plus },
    {
      id: 'requests',
      label: 'All Requests',
      icon: ClipboardList,
      badge: metrics.activeCount,
    },
    { id: 'locations', label: 'Campus Spaces', icon: Building2 },
  ];

  return (
    <DashboardShell
      portalTitle="Student Maintenance Portal"
      portalSubtitle={`Welcome to CampusCare, ${activeUser.name} • Smarter Campus. Better Living.`}
      user={activeUser}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as typeof activeTab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search campus location, description, or ID..."
      notifications={notifications}
      onMarkNotificationsRead={markAllNotificationsRead}
      onRefresh={refresh}
      refreshing={refreshing}
      isConnected={!error}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A6A1] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#118581]"
        >
          <Plus className="h-4 w-4" />
          <span>Report Issue</span>
        </button>
      }
    >
      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D9534F]/30 bg-[#FDECEC] px-5 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D9534F]" />
            <div>
              <p className="text-sm font-bold text-[#142B4A]">
                CampusCare could not reach the maintenance backend
              </p>
              <p className="text-xs text-[#718096]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1930]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Connection
          </button>
        </div>
      )}

      {loading && requests.length === 0 ? (
        <LoadingScreen message="Loading your CampusCare student portal..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#142B4A] to-[#0B1930] p-6 text-white shadow-card sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center rounded-full bg-[#16A6A1]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E5F6F4]">
                    CampusCare Student Experience
                  </span>
                  <h2 className="mt-2.5 text-xl font-extrabold sm:text-2xl">
                    See something that needs repair?
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Submit a facility request in under 30 seconds and follow every repair stage from
                    Open to Resolved with full campus transparency.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16A6A1] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#118581]"
                >
                  <Plus className="h-4 w-4" />
                  Submit New Request
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  {
                    label: 'Total Requests',
                    value: metrics.total,
                    sub: 'Logged in CampusCare',
                    accent: 'border-t-[#142B4A]',
                    icon: ClipboardList,
                    iconBg: 'bg-[#142B4A]/10 text-[#142B4A]',
                  },
                  {
                    label: 'Open Queue',
                    value: metrics.open,
                    sub: 'Awaiting inspection',
                    accent: 'border-t-[#D9534F]',
                    icon: Clock,
                    iconBg: 'bg-[#FDECEC] text-[#D9534F]',
                  },
                  {
                    label: 'In Progress',
                    value: metrics.inProgress,
                    sub: 'Technician assigned',
                    accent: 'border-t-[#E5A33D]',
                    icon: Wrench,
                    iconBg: 'bg-[#FDF4E2] text-[#E5A33D]',
                  },
                  {
                    label: 'Resolved',
                    value: metrics.resolved,
                    sub: `${metrics.resolutionRate}% completion rate`,
                    accent: 'border-t-[#22966B]',
                    icon: CheckCircle2,
                    iconBg: 'bg-[#E6F5EF] text-[#22966B]',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className={`rounded-2xl border border-slate-200/80 border-t-4 bg-white p-5 shadow-card ${card.accent}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#718096]">{card.label}</span>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-2xl font-extrabold text-[#142B4A]">{card.value}</p>
                      <p className="mt-0.5 text-[11px] text-[#718096]">{card.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                  <div>
                    <h3 className="text-base font-bold text-[#142B4A]">
                      Recent Campus Maintenance Requests
                    </h3>
                    <p className="text-xs text-[#718096]">
                      Click any ticket to view full repair progress and facility details
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('requests')}
                    className="text-xs font-bold text-[#16A6A1] hover:underline"
                  >
                    View all ({requests.length}) →
                  </button>
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#16A6A1]" />
                    <h4 className="mt-3 text-sm font-bold text-[#142B4A]">
                      No matching CampusCare requests
                    </h4>
                    <p className="mt-1 text-xs text-[#718096]">
                      {searchQuery
                        ? 'Try adjusting your search query or clearing filters.'
                        : 'Everything on campus looks great! Report an issue anytime.'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredRequests.slice(0, 6).map((req) => (
                      <div
                        key={req.request_id}
                        onClick={() => setSelectedRequest(req)}
                        className="cursor-pointer px-6 py-4 transition hover:bg-[#F5F7FA]/80"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#16A6A1]">
                                {formatRequestCode(req.request_id)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-sm font-bold text-[#142B4A]">
                                <MapPin className="h-3.5 w-3.5 text-[#16A6A1]" />
                                {req.location}
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#718096]">
                                {inferCategory(req)}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-[#172B4D]">{req.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <PriorityBadge priority={inferPriority(req)} />
                            <StatusBadge status={req.status} />
                          </div>
                        </div>
                        <div className="mt-4">
                          <RequestProgressStepper status={req.status} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'submit' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-7">
                <h2 className="text-lg font-bold text-[#142B4A]">
                  Submit a New Maintenance Request
                </h2>
                <p className="mt-1 text-xs text-[#718096]">
                  Your report goes directly to the CampusCare facilities team for rapid triage.
                </p>
                <div className="mt-6">
                  <SubmitRequestForm
                    onSubmit={handleCreate}
                    onSuccess={() => setActiveTab('requests')}
                  />
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl bg-[#142B4A] p-6 text-white shadow-card">
                  <h3 className="text-base font-bold">Tips for Faster Repairs</h3>
                  <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-200">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A6A1]" />
                      Include exact room numbers or lab names (e.g., &ldquo;Classroom 101&rdquo; or
                      &ldquo;Computer Lab&rdquo;).
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A6A1]" />
                      Mention whether the issue creates a safety hazard (sparks, water leak, broken
                      lock).
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A6A1]" />
                      Check the Campus Spaces tab first to avoid duplicate reports for the same
                      room.
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <h4 className="text-sm font-bold text-[#142B4A]">CampusCare Response Stages</h4>
                  <div className="mt-4 space-y-3 text-xs text-[#718096]">
                    <p>
                      <span className="font-bold text-[#D9534F]">Open:</span> Ticket logged and
                      queued for facilities review.
                    </p>
                    <p>
                      <span className="font-bold text-[#E5A33D]">In Progress:</span> Technician
                      dispatched or repair underway.
                    </p>
                    <p>
                      <span className="font-bold text-[#22966B]">Resolved:</span> Repair verified
                      and ticket closed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { key: 'all', label: 'All Statuses' },
                      { key: 'open', label: 'Open' },
                      { key: 'in_progress', label: 'In Progress' },
                      { key: 'resolved', label: 'Resolved' },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setStatusFilter(tab.key as RequestStatus | 'all')}
                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#142B4A] text-white'
                            : 'bg-[#F5F7FA] text-[#718096] hover:bg-slate-200/70 hover:text-[#172B4D]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-medium text-[#718096]">
                  Showing <strong className="text-[#142B4A]">{filteredRequests.length}</strong>{' '}
                  requests
                </span>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-card">
                  <ClipboardList className="mx-auto h-10 w-10 text-[#16A6A1]" />
                  <h3 className="mt-3 text-base font-bold text-[#142B4A]">
                    No requests match this filter
                  </h3>
                  <p className="mt-1 text-xs text-[#718096]">
                    Try switching back to All Statuses or submit a new CampusCare issue.
                  </p>
                  <div className="mt-5 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('all');
                        setSearchQuery('');
                      }}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-[#142B4A] hover:bg-slate-50"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="rounded-xl bg-[#16A6A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#118581]"
                    >
                      Report Issue
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredRequests.map((req) => (
                    <div
                      key={req.request_id}
                      onClick={() => setSelectedRequest(req)}
                      className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:border-[#16A6A1]/60 hover:shadow-elevated"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#16A6A1]">
                            {formatRequestCode(req.request_id)}
                          </span>
                          <StatusBadge status={req.status} size="sm" />
                        </div>
                        <h4 className="mt-2 flex items-center gap-1.5 text-base font-bold text-[#142B4A]">
                          <MapPin className="h-4 w-4 text-[#16A6A1]" />
                          {req.location}
                        </h4>
                        <p className="mt-1.5 line-clamp-2 text-sm text-[#718096]">
                          {req.description}
                        </p>
                      </div>
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <RequestProgressStepper status={req.status} compact />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'locations' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {metrics.locationBreakdown.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#718096]">
                  No campus locations have logged maintenance requests yet.
                </div>
              ) : (
                metrics.locationBreakdown.map((loc) => (
                  <div
                    key={loc.location}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F6F4] text-[#142B4A]">
                        <Building2 className="h-5 w-5 text-[#16A6A1]" />
                      </div>
                      <span className="font-mono text-xs font-bold text-[#142B4A]">
                        {loc.total} total
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#142B4A]">{loc.location}</h3>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-md bg-[#FDECEC] px-2 py-0.5 font-semibold text-[#B93834]">
                        {loc.open} Open
                      </span>
                      <span className="rounded-md bg-[#FDF4E2] px-2 py-0.5 font-semibold text-[#A87016]">
                        {loc.inProgress} In Progress
                      </span>
                      <span className="rounded-md bg-[#E6F5EF] px-2 py-0.5 font-semibold text-[#187452]">
                        {loc.resolved} Resolved
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      <SubmitRequestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <RequestDetailDrawer
        request={selectedRequest}
        mode="student"
        onClose={() => setSelectedRequest(null)}
      />
    </DashboardShell>
  );
};
