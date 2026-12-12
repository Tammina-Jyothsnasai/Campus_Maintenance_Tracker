import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, maintenanceApi } from '../services/api';
import type {
  CampusNotification,
  CreateRequestPayload,
  MaintenanceRequest,
  RequestStatus,
} from '../types/maintenance';
import { formatRequestCode, STATUS_META } from '../utils/maintenanceHelpers';

const NOTIF_STORAGE_KEY = 'campuscare_notifications_v1';

export function useMaintenanceRequests(initialStatusFilter: RequestStatus | 'all' = 'all') {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>(initialStatusFilter);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [notifications, setNotifications] = useState<CampusNotification[]>(() => {
    try {
      const saved = localStorage.getItem(NOTIF_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CampusNotification[]) : [];
    } catch {
      return [];
    }
  });

  const previousMapRef = useRef<Map<number, MaintenanceRequest>>(new Map());
  const initializedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifications.slice(0, 20)));
    } catch {
      // Ignore storage error
    }
  }, [notifications]);

  const appendNotification = useCallback((item: Omit<CampusNotification, 'id' | 'timestamp' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...item,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const fetchRequests = useCallback(
    async (opts?: { silent?: boolean; statusOverride?: RequestStatus | 'all' }) => {
      const targetStatus = opts?.statusOverride ?? statusFilter;
      if (opts?.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        // Always fetch full dataset for accurate overview KPIs when filter is 'all',
        // or query the filtered endpoint when a specific status filter is requested.
        const data = await maintenanceApi.getRequests(targetStatus);
        const sorted = [...data].sort((a, b) => b.request_id - a.request_id);

        if (targetStatus === 'all') {
          if (initializedRef.current) {
            for (const req of sorted) {
              const prev = previousMapRef.current.get(req.request_id);
              if (!prev) {
                appendNotification({
                  title: `New Request ${formatRequestCode(req.request_id)}`,
                  message: `${req.location}: ${req.description}`,
                  type: 'info',
                  requestId: req.request_id,
                });
              } else if (prev.status !== req.status) {
                appendNotification({
                  title: `${formatRequestCode(req.request_id)} moved to ${STATUS_META[req.status].label}`,
                  message: `${req.location} request status updated.`,
                  type: req.status === 'resolved' ? 'success' : 'warning',
                  requestId: req.request_id,
                });
              }
            }
          } else if (sorted.length > 0 && notifications.length === 0) {
            const latest = sorted[0];
            setNotifications([
              {
                id: 'notif-welcome',
                title: 'Welcome to CampusCare',
                message: `Synced ${sorted.length} active facility records. Latest: ${formatRequestCode(
                  latest.request_id
                )} (${latest.location}).`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'info',
                read: false,
                requestId: latest.request_id,
              },
            ]);
          }

          const nextMap = new Map<number, MaintenanceRequest>();
          for (const item of sorted) nextMap.set(item.request_id, item);
          previousMapRef.current = nextMap;
          initializedRef.current = true;
        }

        setRequests(sorted);
        setLastSyncedAt(new Date());
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Unable to reach the CampusCare backend server at http://127.0.0.1:5000.';
        setError(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [appendNotification, notifications.length, statusFilter]
  );

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const createRequest = useCallback(
    async (payload: CreateRequestPayload) => {
      const created = await maintenanceApi.createRequest(payload);
      setRequests((prev) => [created, ...prev]);
      previousMapRef.current.set(created.request_id, created);
      appendNotification({
        title: `Submitted ${formatRequestCode(created.request_id)}`,
        message: `${created.location} — ${created.description}`,
        type: 'info',
        requestId: created.request_id,
      });
      setLastSyncedAt(new Date());
      return created;
    },
    [appendNotification]
  );

  const updateStatus = useCallback(
    async (requestId: number, status: RequestStatus) => {
      const updated = await maintenanceApi.updateRequestStatus(requestId, status);
      setRequests((prev) => {
        if (statusFilter !== 'all' && updated.status !== statusFilter) {
          return prev.filter((r) => r.request_id !== requestId);
        }
        return prev.map((r) => (r.request_id === requestId ? updated : r));
      });
      previousMapRef.current.set(updated.request_id, updated);
      appendNotification({
        title: `${formatRequestCode(updated.request_id)} marked ${STATUS_META[status].label}`,
        message: `${updated.location} work order updated in MySQL.`,
        type: status === 'resolved' ? 'success' : 'warning',
        requestId: updated.request_id,
      });
      setLastSyncedAt(new Date());
      return updated;
    },
    [appendNotification, statusFilter]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return {
    requests,
    statusFilter,
    setStatusFilter,
    loading,
    refreshing,
    error,
    lastSyncedAt,
    notifications,
    markAllNotificationsRead,
    refresh: () => fetchRequests({ silent: true }),
    reload: () => fetchRequests({ silent: false }),
    createRequest,
    updateStatus,
  };
}
