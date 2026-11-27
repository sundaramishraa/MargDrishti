import { SEVERITY_COLOR } from '@/lib/constants';
export default function Legend() {
  return <div className="flex flex-wrap gap-3 text-xs text-slate-700">{['minor', 'moderate', 'severe', 'critical', 'unassessed'].map(s => <span key={s} className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded-full" style={{ background: SEVERITY_COLOR[s] }} />{s === 'unassessed' ? 'not assessed' : s}</span>)}</div>;
}
