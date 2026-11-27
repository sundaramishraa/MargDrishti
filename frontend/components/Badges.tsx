import { SEVERITY_COLOR, AUTHORITY_INFO } from '@/lib/constants';

export function SeverityBadge({
  severity,
  estimate
}: {
  severity: string;
  estimate?: boolean;
}) {
  const s = (severity || 'moderate').toLowerCase();

  // Normalize Low/Medium/High alongside minor/moderate/severe/critical
  let color = '#d97706';
  let label = s;

  if (s === 'low' || s === 'minor') {
    color = '#15803d'; // Green
    label = s === 'minor' ? 'Low' : 'Low';
  } else if (s === 'medium' || s === 'moderate') {
    color = '#d97706'; // Warm Amber/Orange
    label = s === 'moderate' ? 'Medium' : 'Medium';
  } else if (s === 'high' || s === 'severe' || s === 'critical') {
    color = '#dc2626'; // Alert Red
    label = s === 'critical' ? 'Critical' : 'High';
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-white shadow-sm"
      style={{ background: color }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
      <span>{label} Severity</span>
      {estimate && <span className="text-[10px] opacity-90">(AI)</span>}
    </span>
  );
}

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'bg-slate-100 text-slate-800 border-slate-300',
  'Under AI Analysis': 'bg-purple-100 text-purple-900 border-purple-300',
  'AI Analysis Completed': 'bg-indigo-100 text-indigo-900 border-indigo-300',
  'Pending Inspection': 'bg-amber-100 text-amber-900 border-amber-300',
  'Assigned to Inspector': 'bg-blue-100 text-blue-900 border-blue-300',
  'Inspection in Progress': 'bg-sky-100 text-sky-900 border-sky-300',
  'Inspection Completed': 'bg-cyan-100 text-cyan-900 border-cyan-300',
  Verified: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Assigned to Repair Team': 'bg-orange-100 text-orange-900 border-orange-300',
  'Assigned to Ward Officer': 'bg-orange-100 text-orange-900 border-orange-300',
  'Repair Scheduled': 'bg-amber-100 text-amber-900 border-amber-300',
  'Repair In Progress': 'bg-yellow-100 text-yellow-900 border-yellow-300',
  'Awaiting Verification': 'bg-violet-100 text-violet-900 border-violet-300',
  Resolved: 'bg-green-100 text-green-900 border-green-300 font-bold',
  Rejected: 'bg-rose-100 text-rose-900 border-rose-300',
  Reopened: 'bg-red-100 text-red-900 border-red-300'
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLE[status] || 'bg-slate-100 text-slate-800 border-slate-300';
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-semibold ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {status}
    </span>
  );
}

export function AuthorityBadge({ authority }: { authority: string }) {
  const info = AUTHORITY_INFO[authority] || AUTHORITY_INFO.Other;
  return (
    <span
      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-white"
      style={{ backgroundColor: info.badgeColor }}
      title={info.full}
    >
      {authority}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = (priority || 'normal').toLowerCase();
  const styles: Record<string, string> = {
    urgent: 'bg-red-600 text-white font-bold',
    high: 'bg-orange-500 text-white font-semibold',
    normal: 'bg-blue-600 text-white',
    low: 'bg-slate-500 text-white'
  };
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs capitalize ${styles[p] || styles.normal}`}>
      {p} priority
    </span>
  );
}

// Demo badge removed completely per instructions
export function DemoBadge({ className = '' }: { className?: string }) {
  return null;
}
