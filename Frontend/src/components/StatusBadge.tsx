import React from 'react';
import type { PriorityLevel, RequestStatus } from '../types/maintenance';
import { STATUS_META } from '../utils/maintenanceHelpers';

export const StatusBadge: React.FC<{ status: RequestStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  const meta = STATUS_META[status];
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${pad} ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
      {meta.label}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
  const cls =
    priority === 'High'
      ? 'bg-[#FDECEC] text-[#B93834] border-[#F5C2C0]'
      : priority === 'Medium'
      ? 'bg-[#FDF4E2] text-[#A87016] border-[#F5DBA8]'
      : 'bg-slate-100 text-[#718096] border-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {priority}
    </span>
  );
};
