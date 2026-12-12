import React from 'react';
import { Check, Clock, Wrench } from 'lucide-react';
import type { RequestStatus } from '../types/maintenance';
import { STATUS_META } from '../utils/maintenanceHelpers';

interface RequestProgressStepperProps {
  status: RequestStatus;
  compact?: boolean;
}

const STEPS = [
  { key: 'open', label: 'Reported', sub: 'Logged in CampusCare', icon: Clock },
  { key: 'in_progress', label: 'In Progress', sub: 'Maintenance dispatched', icon: Wrench },
  { key: 'resolved', label: 'Resolved', sub: 'Verified & closed', icon: Check },
] as const;

export const RequestProgressStepper: React.FC<RequestProgressStepperProps> = ({
  status,
  compact = false,
}) => {
  const activeStep = STATUS_META[status].stepIndex;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeStep || (status === 'resolved' && index === 2);
          const isCurrent = index === activeStep && status !== 'resolved';
          const Icon = step.icon;

          return (
            <React.Fragment key={step.key}>
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'border-[#22966B] bg-[#22966B] text-white'
                      : isCurrent
                      ? 'border-[#16A6A1] bg-[#E5F6F4] text-[#142B4A] ring-4 ring-[#E5F6F4]'
                      : 'border-slate-200 bg-slate-50 text-[#718096]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs font-semibold ${
                      isCompleted || isCurrent ? 'text-[#172B4D]' : 'text-[#718096]'
                    }`}
                  >
                    {step.label}
                  </p>
                  {!compact && (
                    <p className="hidden truncate text-[11px] text-[#718096] sm:block">
                      {step.sub}
                    </p>
                  )}
                </div>
              </div>
              {index < STEPS.length - 1 && (
                <div className="h-0.5 flex-1 rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      index < activeStep ? 'w-full bg-[#22966B]' : 'w-0 bg-[#16A6A1]'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
