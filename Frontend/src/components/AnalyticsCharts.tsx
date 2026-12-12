import React, { useState } from 'react';

interface ResolutionRingGaugeProps {
  percentage: number;
  resolved: number;
  total: number;
}

export const ResolutionRingGauge: React.FC<ResolutionRingGaugeProps> = ({
  percentage,
  resolved,
  total,
}) => {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke="#E5F6F4"
            strokeWidth="10"
          />
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={clamped >= 70 ? '#22966B' : '#16A6A1'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold text-[#142B4A]">{clamped}%</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#718096]">
            Resolved
          </span>
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
          Service Resolution Rate
        </p>
        <p className="mt-1 text-sm font-bold text-[#172B4D]">
          {resolved} of {total} completed
        </p>
        <p className="mt-1 text-xs text-[#718096]">
          Target benchmark: <span className="font-semibold text-[#16A6A1]">75%+</span>
        </p>
      </div>
    </div>
  );
};

interface DonutSegment {
  key: string;
  label: string;
  value: number;
  color: string;
}

export const StatusDonutChart: React.FC<{
  open: number;
  inProgress: number;
  resolved: number;
}> = ({ open, inProgress, resolved }) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const total = open + inProgress + resolved;

  const segments: DonutSegment[] = [
    { key: 'resolved', label: 'Resolved', value: resolved, color: '#22966B' },
    { key: 'in_progress', label: 'In Progress', value: inProgress, color: '#E5A33D' },
    { key: 'open', label: 'Open', value: open, color: '#D9534F' },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const activeSegment = segments.find((s) => s.key === hoveredKey);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#EDF2F7"
            strokeWidth="20"
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value === 0) return null;
              const fraction = seg.value / total;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeFraction * circumference;
              cumulativeFraction += fraction;

              return (
                <circle
                  key={seg.key}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hoveredKey === seg.key ? '23' : '20'}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  onMouseEnter={() => setHoveredKey(seg.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="cursor-pointer transition-all duration-300"
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-[#142B4A]">
            {activeSegment ? activeSegment.value : total}
          </span>
          <span className="text-[11px] font-semibold text-[#718096]">
            {activeSegment ? activeSegment.label : 'Total Issues'}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div
              key={seg.key}
              onMouseEnter={() => setHoveredKey(seg.key)}
              onMouseLeave={() => setHoveredKey(null)}
              className="flex cursor-default items-center justify-between rounded-xl border border-slate-100 bg-[#F5F7FA]/70 px-3.5 py-2.5 transition hover:border-slate-200 hover:bg-white"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-sm font-semibold text-[#172B4D]">{seg.label}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold text-[#142B4A]">{seg.value}</span>
                <span className="font-mono text-xs text-[#718096]">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CategoryBreakdownBars: React.FC<{
  items: { category: string; count: number; percentage: number }[];
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-[#718096]">
        No facility categories recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => (
        <div key={item.category}>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#172B4D]">{item.category}</span>
            <span className="font-mono font-medium text-[#718096]">
              {item.count} ({item.percentage}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(item.percentage, 4)}%`,
                backgroundColor: idx % 2 === 0 ? '#142B4A' : '#16A6A1',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const LocationDistributionBars: React.FC<{
  items: {
    location: string;
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
  }[];
}> = ({ items }) => {
  const topItems = items.slice(0, 6);
  const maxTotal = Math.max(...topItems.map((i) => i.total), 1);

  if (topItems.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-[#718096]">
        No campus locations available yet.
      </p>
    );
  }

  return (
    <div className="space-y-3.5">
      {topItems.map((loc) => {
        const widthPct = Math.round((loc.total / maxTotal) * 100);
        const resolvedPct = loc.total > 0 ? (loc.resolved / loc.total) * 100 : 0;
        const progressPct = loc.total > 0 ? (loc.inProgress / loc.total) * 100 : 0;
        const openPct = loc.total > 0 ? (loc.open / loc.total) * 100 : 0;

        return (
          <div key={loc.location}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="truncate font-semibold text-[#172B4D]">{loc.location}</span>
              <span className="shrink-0 font-mono text-[#718096]">
                {loc.total} {loc.total === 1 ? 'request' : 'requests'}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="flex h-full overflow-hidden rounded-full transition-all duration-500"
                style={{ width: `${Math.max(widthPct, 8)}%` }}
              >
                {resolvedPct > 0 && (
                  <div
                    style={{ width: `${resolvedPct}%` }}
                    className="h-full bg-[#22966B]"
                    title={`${loc.resolved} Resolved`}
                  />
                )}
                {progressPct > 0 && (
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-[#E5A33D]"
                    title={`${loc.inProgress} In Progress`}
                  />
                )}
                {openPct > 0 && (
                  <div
                    style={{ width: `${openPct}%` }}
                    className="h-full bg-[#D9534F]"
                    title={`${loc.open} Open`}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
