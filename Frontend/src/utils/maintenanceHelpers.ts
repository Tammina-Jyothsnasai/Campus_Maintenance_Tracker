import type {
  FacilityCategory,
  MaintenanceRequest,
  PriorityLevel,
  RequestStatus,
} from '../types/maintenance';

export const STATUS_META: Record<
  RequestStatus,
  {
    label: string;
    shortLabel: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    dotColor: string;
    hex: string;
    stepIndex: number;
  }
> = {
  open: {
    label: 'Open',
    shortLabel: 'Open',
    badgeBg: 'bg-[#FDECEC]',
    badgeText: 'text-[#B93834]',
    badgeBorder: 'border-[#F5C2C0]',
    dotColor: 'bg-[#D9534F]',
    hex: '#D9534F',
    stepIndex: 0,
  },
  in_progress: {
    label: 'In Progress',
    shortLabel: 'In Progress',
    badgeBg: 'bg-[#FDF4E2]',
    badgeText: 'text-[#A87016]',
    badgeBorder: 'border-[#F5DBA8]',
    dotColor: 'bg-[#E5A33D]',
    hex: '#E5A33D',
    stepIndex: 1,
  },
  resolved: {
    label: 'Resolved',
    shortLabel: 'Resolved',
    badgeBg: 'bg-[#E6F5EF]',
    badgeText: 'text-[#187452]',
    badgeBorder: 'border-[#B4E3D0]',
    dotColor: 'bg-[#22966B]',
    hex: '#22966B',
    stepIndex: 2,
  },
};

export const PRESET_LOCATIONS = [
  'Computer Lab',
  'College Library',
  'Classroom 101',
  'Science Block',
  'Main Auditorium',
  'Student Hostel A',
  'Engineering Wing',
  'Campus Cafeteria',
  'Administrative Block',
];

export const CATEGORY_CHIPS: { label: FacilityCategory; promptPrefix: string }[] = [
  { label: 'Electrical & Lighting', promptPrefix: 'Electrical/lighting issue: ' },
  { label: 'Cooling & HVAC', promptPrefix: 'Fan/AC cooling issue: ' },
  { label: 'Plumbing & Water', promptPrefix: 'Plumbing/water issue: ' },
  { label: 'IT & Lab Systems', promptPrefix: 'Lab/projector/network issue: ' },
  { label: 'Furniture & Civil', promptPrefix: 'Desk/door/fixture repair: ' },
  { label: 'General Maintenance', promptPrefix: '' },
];

export function inferCategory(req: MaintenanceRequest): FacilityCategory {
  const text = `${req.location} ${req.description}`.toLowerCase();
  if (/light|tube|bulb|switch|socket|power|electric|wire|outlet|plug/.test(text)) {
    return 'Electrical & Lighting';
  }
  if (/fan|ac|air|cool|hvac|vent|thermostat|heat/.test(text)) {
    return 'Cooling & HVAC';
  }
  if (/water|pipe|tap|leak|sink|washroom|restroom|toilet|drain|cooler/.test(text)) {
    return 'Plumbing & Water';
  }
  if (/computer|pc|projector|wifi|network|printer|lab|screen|monitor|audio|mic/.test(text)) {
    return 'IT & Lab Systems';
  }
  if (/chair|desk|table|door|window|lock|bench|board|hinge|wall|floor/.test(text)) {
    return 'Furniture & Civil';
  }
  return 'General Maintenance';
}

export function inferPriority(req: MaintenanceRequest): PriorityLevel {
  const text = `${req.location} ${req.description}`.toLowerCase();
  if (/spark|fire|shock|flood|leak|no power|security|lock|urgent|smoke|hazard/.test(text)) {
    return 'High';
  }
  if (/not working|broken|failed|outage|jammed|damaged|noise|flicker/.test(text)) {
    return 'Medium';
  }
  return 'Normal';
}

export function formatRequestCode(id: number): string {
  return `CC-${String(id).padStart(4, '0')}`;
}

export function computeMetrics(requests: MaintenanceRequest[]) {
  const total = requests.length;
  const open = requests.filter((r) => r.status === 'open').length;
  const inProgress = requests.filter((r) => r.status === 'in_progress').length;
  const resolved = requests.filter((r) => r.status === 'resolved').length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const activeCount = open + inProgress;
  const uniqueLocations = new Set(requests.map((r) => r.location.trim())).size;

  const byCategoryMap = new Map<FacilityCategory, number>();
  const byLocationMap = new Map<string, { total: number; open: number; inProgress: number; resolved: number }>();

  for (const req of requests) {
    const cat = inferCategory(req);
    byCategoryMap.set(cat, (byCategoryMap.get(cat) ?? 0) + 1);

    const loc = req.location.trim() || 'Unspecified';
    const current = byLocationMap.get(loc) ?? { total: 0, open: 0, inProgress: 0, resolved: 0 };
    current.total += 1;
    if (req.status === 'open') current.open += 1;
    if (req.status === 'in_progress') current.inProgress += 1;
    if (req.status === 'resolved') current.resolved += 1;
    byLocationMap.set(loc, current);
  }

  const categoryBreakdown = Array.from(byCategoryMap.entries())
    .map(([category, count]) => ({
      category,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const locationBreakdown = Array.from(byLocationMap.entries())
    .map(([location, counts]) => ({
      location,
      ...counts,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    total,
    open,
    inProgress,
    resolved,
    activeCount,
    resolutionRate,
    uniqueLocations,
    categoryBreakdown,
    locationBreakdown,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRequestsToCsv(requests: MaintenanceRequest[], reportLabel = 'Facility Maintenance Report') {
  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10);
  const metrics = computeMetrics(requests);

  const lines = [
    `"CampusCare — Smarter Campus. Better Living."`,
    `"Report Title","${reportLabel}"`,
    `"Generated At","${now.toLocaleString()}"`,
    `"Total Requests",${metrics.total},"Open",${metrics.open},"In Progress",${metrics.inProgress},"Resolved",${metrics.resolved},"Resolution Rate","${metrics.resolutionRate}%"`,
    '',
    ['Request Code', 'Request ID', 'Location', 'Category', 'Priority', 'Status', 'Description']
      .map(escapeCsvCell)
      .join(','),
    ...requests.map((r) =>
      [
        formatRequestCode(r.request_id),
        r.request_id,
        r.location,
        inferCategory(r),
        inferPriority(r),
        STATUS_META[r.status].label,
        r.description,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `campuscare-report-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
