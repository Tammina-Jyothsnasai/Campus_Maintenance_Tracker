import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, Layers, MapPin, ShieldAlert, Wrench, X } from 'lucide-react';
import type { MaintenanceRequest, RequestStatus } from '../types/maintenance';
import {
  formatRequestCode,
  inferCategory,
  inferPriority,
  STATUS_META,
} from '../utils/maintenanceHelpers';
import { RequestProgressStepper } from './RequestProgressStepper';
import { PriorityBadge, StatusBadge } from './StatusBadge';

interface RequestDetailDrawerProps {
  request: MaintenanceRequest | null;
  mode: 'student' | 'staff';
  onClose: () => void;
  onUpdateStatus?: (requestId: number, status: RequestStatus) => Promise<unknown>;
}

export const RequestDetailDrawer: React.FC<RequestDetailDrawerProps> = ({
  request,
  mode,
  onClose,
  onUpdateStatus,
}) => {
  const [updatingStatus, setUpdatingStatus] = useState<RequestStatus | null>(null);

  if (!request) return null;

  const category = inferCategory(request);
  const priority = inferPriority(request);

  const handleStatusChange = async (next: RequestStatus) => {
    if (!onUpdateStatus || request.status === next) return;
    setUpdatingStatus(next);
    try {
      await onUpdateStatus(request.request_id, next);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#0B1930]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#16A6A1]">
                {formatRequestCode(request.request_id)}
              </span>
              <span className="text-xs text-slate-300">•</span>
              <span className="text-xs font-medium text-[#718096]">CampusCare Work Order</span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-[#142B4A]">{request.location}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#718096] transition hover:bg-slate-100 hover:text-[#172B4D]"
            aria-label="Close detail panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={priority} />
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#172B4D]">
              <Layers className="h-3.5 w-3.5 text-[#16A6A1]" />
              {category}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Reported Issue Description
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#172B4D]">{request.description}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#718096]">
              CampusCare Resolution Progress
            </p>
            <RequestProgressStepper status={request.status} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#718096]">
                <MapPin className="h-3.5 w-3.5 text-[#16A6A1]" />
                Campus Location
              </div>
              <p className="mt-1 text-sm font-semibold text-[#172B4D]">{request.location}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#718096]">
                <Building2 className="h-3.5 w-3.5 text-[#142B4A]" />
                Database Record ID
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-[#172B4D]">
                #{request.request_id}
              </p>
            </div>
            {request.reported_by_name && (
              <div className="col-span-2 rounded-xl border border-slate-200 bg-[#F5F7FA]/60 p-3.5">
                <p className="text-xs font-medium text-[#718096]">Reported By</p>
                <p className="mt-1 text-sm font-semibold text-[#142B4A]">
                  {request.reported_by_name}
                  {request.reported_by_campus_id && (
                    <span className="ml-2 font-mono text-xs text-[#16A6A1]">
                      ({request.reported_by_campus_id})
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>

          {mode === 'staff' && onUpdateStatus ? (
            <div className="rounded-xl border border-[#142B4A]/15 bg-[#F5F7FA] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#142B4A]">
                Update Work Order Status
              </p>
              <p className="mt-1 text-xs text-[#718096]">
                Changes sync immediately to the CampusCare database and update student tracking.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(
                  [
                    { status: 'open', label: 'Mark Open', icon: Clock },
                    { status: 'in_progress', label: 'In Progress', icon: Wrench },
                    { status: 'resolved', label: 'Mark Resolved', icon: CheckCircle2 },
                  ] as const
                ).map((action) => {
                  const Icon = action.icon;
                  const active = request.status === action.status;
                  const busy = updatingStatus === action.status;
                  return (
                    <button
                      key={action.status}
                      type="button"
                      disabled={active || updatingStatus !== null}
                      onClick={() => handleStatusChange(action.status)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#16A6A1] bg-[#E5F6F4] text-[#142B4A]'
                          : 'border-slate-200 bg-white text-[#172B4D] hover:border-[#142B4A] hover:bg-slate-50'
                      } disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {busy ? 'Saving...' : action.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-[#16A6A1]/25 bg-[#E5F6F4]/60 p-4">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#16A6A1]" />
              <div className="text-xs leading-relaxed text-[#142B4A]">
                <span className="font-semibold">Live Transparency:</span> Status is currently{' '}
                <span className="font-semibold">{STATUS_META[request.status].label}</span>. Campus
                maintenance staff update this ticket directly as technicians inspect and complete the
                repair.
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 px-6 py-4 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#142B4A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0B1930]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
