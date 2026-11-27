export const SEVERITY_COLOR: Record<string, string> = {
  low: '#15803d',       // Low Severity: Green
  minor: '#15803d',     // Minor/Low: Green
  medium: '#d97706',    // Medium Severity: Orange/Amber
  moderate: '#d97706',  // Moderate/Medium: Orange/Amber
  high: '#dc2626',      // High Severity: Red
  severe: '#dc2626',    // Severe/High: Red
  critical: '#b91c1c',  // Critical/Urgent: Dark Red
  unassessed: '#64748b' // Infrastructure Gray
};

export const SEVERITIES = ['low', 'medium', 'high', 'minor', 'moderate', 'severe', 'critical'];

export const STATUSES = [
  'Submitted',
  'Under AI Analysis',
  'AI Analysis Completed',
  'Pending Inspection',
  'Assigned to Inspector',
  'Inspection in Progress',
  'Inspection Completed',
  'Verified',
  'Assigned to Repair Team',
  'Assigned to Ward Officer',
  'Repair Scheduled',
  'Repair In Progress',
  'Awaiting Verification',
  'Resolved',
  'Rejected',
  'Reopened'
];

export const AUTHORITIES = ['MCD', 'PWD Delhi', 'NDMC', 'DDA', 'NHAI', 'Other'] as const;
export type RoadAuthority = typeof AUTHORITIES[number];

export const AUTHORITY_INFO: Record<string, { name: string; full: string; desc: string; badgeColor: string }> = {
  MCD: {
    name: 'MCD',
    full: 'Municipal Corporation of Delhi',
    desc: 'Internal colony roads, ward streets, and municipal arteries',
    badgeColor: '#12355b'
  },
  'PWD Delhi': {
    name: 'PWD Delhi',
    full: 'Public Works Department, Delhi',
    desc: 'Major arterial roads (ROW > 60 ft), Ring Road, flyovers, and master plan roads',
    badgeColor: '#0b2545'
  },
  NDMC: {
    name: 'NDMC',
    full: 'New Delhi Municipal Council',
    desc: 'Lutyens Delhi, Connaught Place, Chanakyapuri and central government enclaves',
    badgeColor: '#047857'
  },
  DDA: {
    name: 'DDA',
    full: 'Delhi Development Authority',
    desc: 'Sub-cities (Dwarka, Rohini sectors, Narela) and housing pockets',
    badgeColor: '#7c3aed'
  },
  NHAI: {
    name: 'NHAI',
    full: 'National Highways Authority of India',
    desc: 'National highways, expressways (NH-44, NH-48, NE-3 Delhi-Meerut, UER-II)',
    badgeColor: '#c2410c'
  },
  Other: {
    name: 'Other',
    full: 'NCR Development Authorities (GMDA, Noida Authority, GDA)',
    desc: 'Haryana & Uttar Pradesh NCR development authorities and border corridors',
    badgeColor: '#475569'
  }
};

export const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;

export const DELHI_NCR_REGIONS = [
  // Delhi Districts
  { name: 'New Delhi', state: 'Delhi', isDelhi: true },
  { name: 'South Delhi', state: 'Delhi', isDelhi: true },
  { name: 'North Delhi', state: 'Delhi', isDelhi: true },
  { name: 'East Delhi', state: 'Delhi', isDelhi: true },
  { name: 'West Delhi', state: 'Delhi', isDelhi: true },
  { name: 'Central Delhi', state: 'Delhi', isDelhi: true },
  { name: 'North-East Delhi', state: 'Delhi', isDelhi: true },
  { name: 'North-West Delhi', state: 'Delhi', isDelhi: true },
  { name: 'South-East Delhi', state: 'Delhi', isDelhi: true },
  { name: 'South-West Delhi', state: 'Delhi', isDelhi: true },
  { name: 'Shahdara', state: 'Delhi', isDelhi: true },
  // NCR Cities
  { name: 'Gurugram', state: 'Haryana', isDelhi: false },
  { name: 'Noida', state: 'Uttar Pradesh', isDelhi: false },
  { name: 'Greater Noida', state: 'Uttar Pradesh', isDelhi: false },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', isDelhi: false },
  { name: 'Faridabad', state: 'Haryana', isDelhi: false },
  { name: 'Sonipat', state: 'Haryana', isDelhi: false },
  { name: 'Bahadurgarh', state: 'Haryana', isDelhi: false },
  { name: 'Meerut', state: 'Uttar Pradesh', isDelhi: false }
];

export const DELHI_CENTER: [number, number] = [28.6139, 77.209]; // Connaught Place, New Delhi

export const DISCLAIMER =
  'AI-generated pothole detection and severity estimates are preliminary and confirmed through physical engineering inspection.';
export const AUTHORITY_DISCLAIMER =
  'Statutory jurisdiction assigned by road classification and Right-of-Way (ROW) width.';

export const fmt = (d?: string | Date) =>
  d
    ? new Date(d).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata'
      })
    : '-';

export const fmtDate = (d?: string | Date) =>
  d
    ? new Date(d).toLocaleDateString('en-IN', {
        dateStyle: 'medium',
        timeZone: 'Asia/Kolkata'
      })
    : '-';
