import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  LayoutGrid,
  List,
  MapPin,
  Printer,
  RefreshCw,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CategoryBreakdownBars,
  LocationDistributionBars,
  ResolutionRingGauge,
  StatusDonutChart,
} from '../components/AnalyticsCharts';
import { BrandLogo } from '../components/BrandLogo';
import { DashboardShell, type NavItem } from '../components/DashboardShell';
import { LoadingScreen } from '../components/LoadingScreen';
import { RequestDetailDrawer } from '../components/RequestDetailDrawer';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMaintenanceRequests } from '../hooks/useMaintenanceRequests';
import { authApi } from '../services/api';
import type { AuthActivityResponse, MaintenanceRequest, RequestStatus } from '../types/maintenance';
import {
  computeMetrics,
  exportRequestsToCsv,
  formatRequestCode,
  inferCategory,
  inferPriority,
  STATUS_META,
} from '../utils/maintenanceHelpers';

export const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const activeUser = user!;

  useEffect(() => {
    document.title = 'Staff Operations Console — CampusCare';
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
    updateStatus,
  } = useMaintenanceRequests('all');

  const [activeTab, setActiveTab] = useState<'overview' | 'work-orders' | 'reports' | 'accounts'>(
    'overview'
  );
  const [authActivity, setAuthActivity] = useState<AuthActivityResponse | null>(null);
  const [loadingActivity, setLoadingActivity] = useState(false);

  useEffect(() => {
    if (activeTab !== 'accounts') return;
    setLoadingActivity(true);
    authApi
      .getActivity()
      .then((res) => setAuthActivity(res))
      .catch(() => setAuthActivity(null))
      .finally(() => setLoadingActivity(false));
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);

  const metrics = useMemo(() => computeMetrics(requests), [requests]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(requests.map((r) => r.location.trim()))).sort(),
    [requests]
  );

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (locationFilter !== 'all' && req.location.trim() !== locationFilter) return false;
      if (!q) return true;
      return (
        req.location.toLowerCase().includes(q) ||
        req.description.toLowerCase().includes(q) ||
        formatRequestCode(req.request_id).toLowerCase().includes(q) ||
        String(req.request_id).includes(q) ||
        inferCategory(req).toLowerCase().includes(q)
      );
    });
  }, [locationFilter, requests, searchQuery]);

  const handleStatusUpdate = async (requestId: number, nextStatus: RequestStatus) => {
    setUpdatingId(requestId);
    try {
      const updated = await updateStatus(requestId, nextStatus);
      if (selectedRequest?.request_id === requestId) {
        setSelectedRequest(updated);
      }
      pushToast({
        title: `${formatRequestCode(requestId)} → ${STATUS_META[nextStatus].label}`,
        description: `${updated.location} work order saved in CampusCare.`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Unable to update request status.',
        variant: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = () => {
    exportRequestsToCsv(filteredRequests, 'CampusCare Facility Work Order Report');
    pushToast({
      title: 'CampusCare CSV Report Exported',
      description: `Downloaded ${filteredRequests.length} work order records.`,
      variant: 'info',
    });
  };

  const handlePrintReport = () => {
    setActiveTab('reports');
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Operations Overview', icon: LayoutDashboard },
    {
      id: 'work-orders',
      label: 'Work Orders',
      icon: ClipboardList,
      badge: metrics.open + metrics.inProgress,
    },
    { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
    { id: 'accounts', label: 'Users & Logins', icon: Users },
  ];

  return (
    <DashboardShell
      portalTitle="Faculty & Maintenance Staff Console"
      portalSubtitle="CampusCare Operations • Organization, Control & Facility Analytics"
      user={activeUser}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as typeof activeTab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search work orders, locations, categories, ID..."
      notifications={notifications}
      onMarkNotificationsRead={markAllNotificationsRead}
      onRefresh={refresh}
      refreshing={refreshing}
      isConnected={!error}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#142B4A] transition hover:border-[#16A6A1]"
          >
            <Download className="h-3.5 w-3.5 text-[#16A6A1]" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B4A] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0B1930]"
          >
            <Printer className="h-3.5 w-3.5 text-[#16A6A1]" />
            <span className="hidden sm:inline">Print Report</span>
          </button>
        </div>
      }
    >
      {error && (
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D9534F]/30 bg-[#FDECEC] px-5 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D9534F]" />
            <div>
              <p className="text-sm font-bold text-[#142B4A]">
                CampusCare API connection unavailable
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
        <LoadingScreen message="Loading CampusCare operations console..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:col-span-8">
                  {[
                    {
                      label: 'Total Orders',
                      value: metrics.total,
                      sub: `${metrics.uniqueLocations} locations`,
                      border: 'border-b-[#142B4A]',
                      icon: ClipboardList,
                      iconColor: 'text-[#142B4A] bg-[#142B4A]/10',
                    },
                    {
                      label: 'Open Queue',
                      value: metrics.open,
                      sub: 'Needs dispatch',
                      border: 'border-b-[#D9534F]',
                      icon: Clock,
                      iconColor: 'text-[#D9534F] bg-[#FDECEC]',
                    },
                    {
                      label: 'In Progress',
                      value: metrics.inProgress,
                      sub: 'Active repairs',
                      border: 'border-b-[#E5A33D]',
                      icon: Wrench,
                      iconColor: 'text-[#E5A33D] bg-[#FDF4E2]',
                    },
                    {
                      label: 'Resolved',
                      value: metrics.resolved,
                      sub: 'Verified closed',
                      border: 'border-b-[#22966B]',
                      icon: CheckCircle2,
                      iconColor: 'text-[#22966B] bg-[#E6F5EF]',
                    },
                  ].map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                      <div
                        key={kpi.label}
                        className={`rounded-2xl border border-slate-200/80 border-b-4 bg-white p-5 shadow-card ${kpi.border}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#718096]">{kpi.label}</span>
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.iconColor}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-3 text-3xl font-extrabold text-[#142B4A]">{kpi.value}</p>
                        <p className="mt-1 text-[11px] font-medium text-[#718096]">{kpi.sub}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card xl:col-span-4">
                  <ResolutionRingGauge
                    percentage={metrics.resolutionRate}
                    resolved={metrics.resolved}
                    total={metrics.total}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#142B4A]">Status Distribution</h3>
                      <p className="text-xs text-[#718096]">
                        Live breakdown of all campus maintenance requests
                      </p>
                    </div>
                  </div>
                  <StatusDonutChart
                    open={metrics.open}
                    inProgress={metrics.inProgress}
                    resolved={metrics.resolved}
                  />
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#142B4A]">
                        Location Workload Hotspots
                      </h3>
                      <p className="text-xs text-[#718096]">
                        Volume across buildings, labs, and classrooms
                      </p>
                    </div>
                    <Building2 className="h-5 w-5 text-[#16A6A1]" />
                  </div>
                  <LocationDistributionBars items={metrics.locationBreakdown} />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                  <div>
                    <h3 className="text-base font-bold text-[#142B4A]">
                      Active Maintenance Queue
                    </h3>
                    <p className="text-xs text-[#718096]">
                      One-click status updates sync directly with MySQL
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('work-orders')}
                    className="text-xs font-bold text-[#16A6A1] hover:underline"
                  >
                    Open Full Work Order Manager →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F5F7FA] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                      <tr>
                        <th className="px-6 py-3">Work Order</th>
                        <th className="px-4 py-3">Location</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Quick Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRequests.slice(0, 7).map((req) => (
                        <tr
                          key={req.request_id}
                          onClick={() => setSelectedRequest(req)}
                          className="cursor-pointer transition hover:bg-[#F5F7FA]/80"
                        >
                          <td className="px-6 py-3.5 font-mono text-xs font-bold text-[#16A6A1]">
                            {formatRequestCode(req.request_id)}
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[#142B4A]">
                            {req.location}
                          </td>
                          <td className="max-w-xs truncate px-4 py-3.5 text-xs text-[#718096]">
                            {req.description}
                          </td>
                          <td className="px-4 py-3.5">
                            <PriorityBadge priority={inferPriority(req)} />
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={req.status} size="sm" />
                          </td>
                          <td
                            className="px-6 py-3.5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {req.status === 'open' && (
                              <button
                                type="button"
                                disabled={updatingId === req.request_id}
                                onClick={() => handleStatusUpdate(req.request_id, 'in_progress')}
                                className="rounded-lg bg-[#E5F6F4] px-3 py-1.5 text-xs font-bold text-[#142B4A] transition hover:bg-[#16A6A1] hover:text-white disabled:opacity-50"
                              >
                                {updatingId === req.request_id ? 'Updating...' : 'Start Work'}
                              </button>
                            )}
                            {req.status === 'in_progress' && (
                              <button
                                type="button"
                                disabled={updatingId === req.request_id}
                                onClick={() => handleStatusUpdate(req.request_id, 'resolved')}
                                className="rounded-lg bg-[#E6F5EF] px-3 py-1.5 text-xs font-bold text-[#187452] transition hover:bg-[#22966B] hover:text-white disabled:opacity-50"
                              >
                                {updatingId === req.request_id ? 'Updating...' : 'Mark Resolved'}
                              </button>
                            )}
                            {req.status === 'resolved' && (
                              <button
                                type="button"
                                disabled={updatingId === req.request_id}
                                onClick={() => handleStatusUpdate(req.request_id, 'open')}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#718096] transition hover:border-[#142B4A] hover:text-[#142B4A] disabled:opacity-50"
                              >
                                Reopen
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'work-orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'open', label: 'Open' },
                      { key: 'in_progress', label: 'In Progress' },
                      { key: 'resolved', label: 'Resolved' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setStatusFilter(st.key)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        statusFilter === st.key
                          ? 'bg-[#142B4A] text-white'
                          : 'bg-[#F5F7FA] text-[#718096] hover:bg-slate-200/70 hover:text-[#172B4D]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}

                  <select
                    aria-label="Filter by location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#142B4A] focus:border-[#16A6A1] focus:outline-none"
                  >
                    <option value="all">All Locations</option>
                    {uniqueLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="mr-2 text-xs text-[#718096]">
                    <strong className="text-[#142B4A]">{filteredRequests.length}</strong> work orders
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-[#F5F7FA] p-1">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        viewMode === 'table'
                          ? 'bg-white text-[#142B4A] shadow-sm'
                          : 'text-[#718096]'
                      }`}
                    >
                      <List className="h-3.5 w-3.5" />
                      Table
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('board')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        viewMode === 'board'
                          ? 'bg-white text-[#142B4A] shadow-sm'
                          : 'text-[#718096]'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      Board
                    </button>
                  </div>
                </div>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-card">
                  <ClipboardList className="mx-auto h-10 w-10 text-[#16A6A1]" />
                  <h3 className="mt-3 text-base font-bold text-[#142B4A]">
                    No work orders match the active filters
                  </h3>
                  <p className="mt-1 text-xs text-[#718096]">
                    Reset your status or location filter to inspect all CampusCare maintenance
                    requests.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setLocationFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-4 rounded-xl bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : viewMode === 'table' ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F5F7FA] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                        <tr>
                          <th className="px-6 py-3.5">Code</th>
                          <th className="px-4 py-3.5">Location</th>
                          <th className="px-4 py-3.5">Category</th>
                          <th className="px-4 py-3.5">Issue Description</th>
                          <th className="px-4 py-3.5">Priority</th>
                          <th className="px-4 py-3.5">Status</th>
                          <th className="px-6 py-3.5 text-right">Update Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRequests.map((req) => (
                          <tr
                            key={req.request_id}
                            onClick={() => setSelectedRequest(req)}
                            className="cursor-pointer transition hover:bg-[#F5F7FA]/75"
                          >
                            <td className="px-6 py-4 font-mono text-xs font-bold text-[#16A6A1]">
                              {formatRequestCode(req.request_id)}
                            </td>
                            <td className="px-4 py-4 font-semibold text-[#142B4A]">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-[#16A6A1]" />
                                {req.location}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-xs text-[#718096]">
                              {inferCategory(req)}
                            </td>
                            <td className="max-w-sm px-4 py-4 text-xs text-[#172B4D]">
                              {req.description}
                            </td>
                            <td className="px-4 py-4">
                              <PriorityBadge priority={inferPriority(req)} />
                            </td>
                            <td className="px-4 py-4">
                              <StatusBadge status={req.status} size="sm" />
                            </td>
                            <td
                              className="px-6 py-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                aria-label={`Change status for ${formatRequestCode(req.request_id)}`}
                                value={req.status}
                                disabled={updatingId === req.request_id}
                                onChange={(e) =>
                                  handleStatusUpdate(
                                    req.request_id,
                                    e.target.value as RequestStatus
                                  )
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#142B4A] focus:border-[#16A6A1] focus:outline-none disabled:opacity-50"
                              >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {(['open', 'in_progress', 'resolved'] as RequestStatus[]).map((colStatus) => {
                    const colItems = filteredRequests.filter((r) => r.status === colStatus);
                    const meta = STATUS_META[colStatus];
                    return (
                      <div
                        key={colStatus}
                        className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card"
                      >
                        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${meta.dotColor}`} />
                            <h3 className="text-sm font-bold text-[#142B4A]">{meta.label}</h3>
                          </div>
                          <span className="rounded-full bg-[#F5F7FA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#142B4A]">
                            {colItems.length}
                          </span>
                        </div>
                        <div className="space-y-3">
                          {colItems.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[#718096]">
                              No {meta.label.toLowerCase()} work orders
                            </p>
                          ) : (
                            colItems.map((req) => (
                              <div
                                key={req.request_id}
                                onClick={() => setSelectedRequest(req)}
                                className="cursor-pointer rounded-xl border border-slate-200 bg-[#F5F7FA]/60 p-3.5 transition hover:border-[#16A6A1] hover:bg-white"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-[#16A6A1]">
                                    {formatRequestCode(req.request_id)}
                                  </span>
                                  <PriorityBadge priority={inferPriority(req)} />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-[#142B4A]">
                                  {req.location}
                                </p>
                                <p className="mt-1 line-clamp-2 text-xs text-[#718096]">
                                  {req.description}
                                </p>
                                <div
                                  className="mt-3 flex gap-1.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {colStatus !== 'in_progress' && (
                                    <button
                                      type="button"
                                      disabled={updatingId === req.request_id}
                                      onClick={() =>
                                        handleStatusUpdate(req.request_id, 'in_progress')
                                      }
                                      className="flex-1 rounded-lg bg-[#FDF4E2] py-1.5 text-[11px] font-bold text-[#A87016] hover:bg-[#E5A33D] hover:text-white"
                                    >
                                      In Progress
                                    </button>
                                  )}
                                  {colStatus !== 'resolved' && (
                                    <button
                                      type="button"
                                      disabled={updatingId === req.request_id}
                                      onClick={() => handleStatusUpdate(req.request_id, 'resolved')}
                                      className="flex-1 rounded-lg bg-[#E6F5EF] py-1.5 text-[11px] font-bold text-[#187452] hover:bg-[#22966B] hover:text-white"
                                    >
                                      Resolve
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="print-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div>
                  <BrandLogo variant="full" size="md" showTagline />
                  <h2 className="mt-4 text-xl font-extrabold text-[#142B4A]">
                    CampusCare Work Order & Facility Summary Report
                  </h2>
                  <p className="mt-1 text-xs text-[#718096]">
                    Generated on {new Date().toLocaleString()} • Prepared by {activeUser.name} (
                    {activeUser.department})
                  </p>
                </div>
                <div className="no-print flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#142B4A] transition hover:border-[#16A6A1]"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#16A6A1]" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16A6A1] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#118581]"
                  >
                    <Printer className="h-4 w-4" />
                    Export / Print PDF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                {[
                  { label: 'Total Requests', val: metrics.total, color: 'text-[#142B4A]' },
                  { label: 'Open', val: metrics.open, color: 'text-[#D9534F]' },
                  { label: 'In Progress', val: metrics.inProgress, color: 'text-[#E5A33D]' },
                  { label: 'Resolved', val: metrics.resolved, color: 'text-[#22966B]' },
                  {
                    label: 'Resolution Rate',
                    val: `${metrics.resolutionRate}%`,
                    color: 'text-[#16A6A1]',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="print-card rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
                  >
                    <p className="text-xs font-semibold text-[#718096]">{item.label}</p>
                    <p className={`mt-2 text-2xl font-extrabold ${item.color}`}>{item.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="print-card rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h3 className="mb-4 text-base font-bold text-[#142B4A]">Status Distribution</h3>
                  <StatusDonutChart
                    open={metrics.open}
                    inProgress={metrics.inProgress}
                    resolved={metrics.resolved}
                  />
                </div>
                <div className="print-card rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h3 className="mb-4 text-base font-bold text-[#142B4A]">
                    Facility Category Distribution
                  </h3>
                  <CategoryBreakdownBars items={metrics.categoryBreakdown} />
                </div>
              </div>

              <div className="print-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-base font-bold text-[#142B4A]">
                    CampusCare Work Order Details ({filteredRequests.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F7FA] font-semibold uppercase tracking-wider text-[#718096]">
                      <tr>
                        <th className="px-6 py-3">Work Order #</th>
                        <th className="px-4 py-3">Location</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Details</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRequests.map((req) => (
                        <tr key={req.request_id}>
                          <td className="px-6 py-3 font-mono font-bold text-[#142B4A]">
                            {formatRequestCode(req.request_id)}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#172B4D]">{req.location}</td>
                          <td className="px-4 py-3 text-[#718096]">{inferCategory(req)}</td>
                          <td className="px-4 py-3 text-[#172B4D]">{req.description}</td>
                          <td className="px-4 py-3">
                            <PriorityBadge priority={inferPriority(req)} />
                          </td>
                          <td className="px-6 py-3">
                            <StatusBadge status={req.status} size="sm" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[#16A6A1]" />
                    <h2 className="text-lg font-bold text-[#142B4A]">
                      Registered Accounts & MySQL Login Activity
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#718096]">
                    Live records from the CampusCare <code className="font-mono">users</code> and{' '}
                    <code className="font-mono">login_logs</code> database tables.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoadingActivity(true);
                    authApi
                      .getActivity()
                      .then((res) => setAuthActivity(res))
                      .finally(() => setLoadingActivity(false));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#142B4A] hover:border-[#16A6A1]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingActivity ? 'animate-spin' : ''}`} />
                  Refresh DB Logs
                </button>
              </div>

              {loadingActivity && !authActivity ? (
                <LoadingScreen message="Fetching registered users and login logs from MySQL..." />
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card lg:col-span-6">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <h3 className="text-sm font-bold text-[#142B4A]">
                        Registered CampusCare Users ({authActivity?.users.length ?? 0})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {(authActivity?.users ?? []).map((u) => (
                        <div
                          key={u.user_id}
                          className="flex items-center justify-between gap-3 px-6 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#142B4A]">
                              {u.full_name}
                            </p>
                            <p className="truncate font-mono text-xs text-[#718096]">{u.email}</p>
                            <p className="mt-0.5 text-[11px] text-[#718096]">
                              {u.department} • {u.campus_id}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                u.role === 'staff'
                                  ? 'bg-[#142B4A] text-white'
                                  : 'bg-[#E5F6F4] text-[#142B4A]'
                              }`}
                            >
                              {u.role === 'staff' ? 'Faculty / Staff' : 'Student'}
                            </span>
                            <p className="mt-1 text-[10px] text-[#718096]">
                              {u.last_login_at
                                ? `Last login: ${new Date(u.last_login_at).toLocaleString()}`
                                : 'No logins yet'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card lg:col-span-6">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <h3 className="text-sm font-bold text-[#142B4A]">
                        Recent Login & Registration Audit ({authActivity?.logs.length ?? 0})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {(authActivity?.logs ?? []).length === 0 ? (
                        <p className="px-6 py-10 text-center text-xs text-[#718096]">
                          No login records yet. Sign in or register to populate MySQL audit logs.
                        </p>
                      ) : (
                        (authActivity?.logs ?? []).map((log) => (
                          <div
                            key={log.log_id}
                            className="flex items-center justify-between gap-3 px-6 py-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#142B4A]">
                                {log.full_name}{' '}
                                <span className="font-normal text-[#718096]">({log.email})</span>
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#718096]">
                                Action:{' '}
                                <span className="font-semibold capitalize text-[#16A6A1]">
                                  {log.action_type}
                                </span>{' '}
                                • Role: {log.role === 'staff' ? 'Faculty / Staff' : 'Student'}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] text-[#718096]">
                              {new Date(log.logged_in_at).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <RequestDetailDrawer
        request={selectedRequest}
        mode="staff"
        onClose={() => setSelectedRequest(null)}
        onUpdateStatus={handleStatusUpdate}
      />
    </DashboardShell>
  );
};
