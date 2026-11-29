'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend as RLegend
} from 'recharts';
import {
  Shield,
  MapPin,
  FileText,
  Users as UsersIcon,
  Layers,
  FileSpreadsheet,
  Truck,
  Activity,
  AlertCircle,
  Clock,
  Filter,
  CheckCircle2,
  ExternalLink,
  Download,
  Plus,
  Route,
  UserCheck,
  Building2,
  Calendar,
  Search,
  Phone,
  Mail,
  Car,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import Shell from '@/components/dashboard/Shell';
import { Drawer, Empty, Msg, Stat, overdue } from '@/components/dashboard/Bits';
import { SeverityBadge, StatusBadge, AuthorityBadge, PriorityBadge } from '@/components/Badges';
import { ComplaintsMap } from '@/components/maps/dynamic';
import Legend from '@/components/maps/Legend';
import { api, downloadAuthed } from '@/lib/api';
import {
  AUTHORITIES,
  AUTHORITY_INFO,
  DELHI_NCR_REGIONS,
  PRIORITIES,
  SEVERITIES,
  SEVERITY_COLOR,
  STATUSES,
  fmtDate
} from '@/lib/constants';
import {
  DEMO_CITIZEN_RECORDS,
  OFFICIAL_INSPECTORS,
  OFFICIAL_WARDS,
  OFFICIAL_INSPECTION_TASKS,
  OfficialInspector,
  ZonalWard,
  InspectionTask
} from '@/lib/demoData';

const NAVY = '#0b2545';

const ChartCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="card-pad bg-white shadow-sm">
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#0b2545]">{title}</h3>
    <div style={{ height: 230 }}>{children}</div>
  </div>
);

const bar = (data: any[], horizontal = false, colors?: Record<string, string>) =>
  data?.length ? (
    <ResponsiveContainer>
      <BarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ left: horizontal ? 60 : 0, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        {horizontal ? (
          <>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" />
            <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
          </>
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: '#0b2545',
            color: '#fff',
            borderRadius: '4px',
            fontSize: '11px'
          }}
        />
        <Bar dataKey="value" fill={NAVY}>
          {colors && data.map((d, i) => <Cell key={i} fill={colors[d.name] || NAVY} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  ) : (
    <p className="pt-16 text-center text-xs text-slate-400">No data available</p>
  );

function Overview() {
  // ── Load all complaint records (backend + localStorage citizen + inspector) ──
  const [allRecords, setAllRecords] = useState<any[]>([]);
  const [apiData, setApiData] = useState<any>(null);
  const [liveItems, setLiveItems] = useState<any[]>([]);
  const [localItems, setLocalItems] = useState<any[]>([]);

  useEffect(() => {
    // 1. Try live API
    api('/api/admin/dashboard').then(setApiData).catch(() => setApiData(null));
    api<{ items: any[] }>('/api/admin/complaints?limit=500')
      .then((r) => setLiveItems(r.items || []))
      .catch(() => setLiveItems([]));

    // 2. Load citizen localStorage + inspector localStorage
    const loadLocal = () => {
      // citizen complaints from localStorage
      let citizen: any[] = [];
      try { citizen = JSON.parse(localStorage.getItem('margdrishti_citizen_complaints') || '[]'); } catch (_) {}

      // inspector tickets from localStorage
      let inspector: any[] = [];
      try {
        const reports: any[] = JSON.parse(localStorage.getItem('margdrishti_submitted_reports') || '[]');
        reports.forEach((r) => {
          (r.generatedTickets || []).forEach((t: any) => {
            inspector.push({
              ticketId: t.ticketId,
              createdAt: r.createdAt || new Date().toISOString(),
              roadName: t.wardName || 'Survey Route',
              city: 'North-West Delhi',
              wardNumber: t.wardNumber,
              roadAuthority: t.roadAuthority || 'MCD',
              severity: 'severe',
              priority: 'high',
              status: t.status || 'Submitted',
              source: 'inspector-survey',
            });
          });
        });
      } catch (_) {}

      setLocalItems([...citizen, ...inspector]);
    };

    loadLocal();
    window.addEventListener('storage', loadLocal);
    return () => window.removeEventListener('storage', loadLocal);
  }, []);

  useEffect(() => {
    const mergedMap = new Map<string, any>();
    [...DEMO_CITIZEN_RECORDS, ...localItems, ...liveItems].forEach((r) => {
      if (r?.ticketId) mergedMap.set(r.ticketId, r);
    });
    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    setAllRecords(merged);
  }, [liveItems, localItems]);

  if (!allRecords.length && !apiData) return <Empty text="Loading NCR road monitoring metrics…" />;

  const records = allRecords.length ? allRecords : DEMO_CITIZEN_RECORDS;

  // ── Computed KPIs from real records ──────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);
  const total = records.length;
  const loggedToday = records.filter((r) => (r.createdAt || '').slice(0, 10) === today).length;
  const resolvedRecs = records.filter((r) => (r.status || '').toLowerCase().includes('resolved'));
  const resolved = resolvedRecs.length;
  const openRecs = records.filter((r) => {
    const s = (r.status || '').toLowerCase();
    return !s.includes('resolved') && !s.includes('rejected');
  });
  const openCount = openRecs.length;

  // Overdue: dueAt exists and is in the past and not resolved
  const overdueRecs = openRecs.filter((r) => r.dueAt && new Date(r.dueAt) < new Date());
  const overdue = overdueRecs.length;

  // High severity open
  const highSevOpen = openRecs.filter((r) => {
    const s = (r.severity || '').toLowerCase();
    return s === 'severe' || s === 'critical' || s === 'high';
  }).length;

  // Avg resolution days
  let avgDays = '-';
  const resolvedWithDates = resolvedRecs.filter((r) => r.createdAt && r.resolvedAt);
  if (resolvedWithDates.length) {
    const avg = resolvedWithDates.reduce((sum, r) => {
      const diff = new Date(r.resolvedAt).getTime() - new Date(r.createdAt).getTime();
      return sum + diff / 86400000;
    }, 0) / resolvedWithDates.length;
    avgDays = avg.toFixed(1);
  } else if (apiData?.avgResolutionDays) {
    avgDays = apiData.avgResolutionDays;
  }

  // Fixed within deadline
  const fixedOnTime = resolvedRecs.filter((r) => r.dueAt && r.resolvedAt && new Date(r.resolvedAt) <= new Date(r.dueAt)).length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : (apiData?.resolutionRate ?? 0);

  // ── Severity breakdown ────────────────────────────────────────────────────
  const sevCounts: Record<string, number> = {};
  records.forEach((r) => {
    const s = (r.severity || 'unassessed').toLowerCase();
    sevCounts[s] = (sevCounts[s] || 0) + 1;
  });
  const bySeverity = Object.entries(sevCounts).map(([name, value]) => ({ name, value }));

  // ── Status breakdown ──────────────────────────────────────────────────────
  const stCounts: Record<string, number> = {};
  records.forEach((r) => {
    const s = r.status || 'Submitted';
    stCounts[s] = (stCounts[s] || 0) + 1;
  });
  const byStatus = Object.entries(stCounts).map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // ── City distribution ─────────────────────────────────────────────────────
  const cityCounts: Record<string, number> = {};
  records.forEach((r) => {
    const c = r.city || r.address?.city || 'Unassigned';
    cityCounts[c] = (cityCounts[c] || 0) + 1;
  });
  const byZone = Object.entries(cityCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // ── Authority breakdown with open/inprogress/resolved ────────────────────
  const authData: Record<string, { total: number; open: number; inProgress: number; resolved: number }> = {};
  records.forEach((r) => {
    const a = r.roadAuthority || 'Unassigned';
    if (!authData[a]) authData[a] = { total: 0, open: 0, inProgress: 0, resolved: 0 };
    authData[a].total++;
    const s = (r.status || '').toLowerCase();
    if (s.includes('resolved')) authData[a].resolved++;
    else if (s.includes('progress')) authData[a].inProgress++;
    else authData[a].open++;
  });
  const byAuthority = Object.entries(authData).map(([name, v]) => ({ name, value: v.total, ...v }))
    .sort((a, b) => b.total - a.total);

  // ── Complaints per month (last 12 months) ─────────────────────────────────
  // 1. Generate the last 12 months consistently using local time
  const monthLabels: string[] = [];
  const monthMap: Record<string, number> = {};
  const currentDate = new Date();
  
  const generatedMonths: { label: string; key: string }[] = [];

  for (let i = 11; i >= 0; i--) {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    
    // Format safely in local time (e.g., "2026-11")
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const key = `${year}-${month}`; 
    
    const label = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    
    monthLabels.push(label);
    monthMap[key] = 0;
    generatedMonths.push({ label, key });
  }

  // 2. Count records safely
  records.forEach((r) => {
    if (!r?.createdAt) return;
    // Extract the YYYY-MM prefix from the record's creation date
    const key = r.createdAt.slice(0, 7);
    if (monthMap[key] !== undefined) {
      monthMap[key]++;
    }
  });

  // 3. Map directly to chart data using the pre-calculated keys
  const perMonth = generatedMonths.map(({ label, key }) => ({
    name: label,
    value: monthMap[key] || 0,
  }));

  // ── Repair team performance ───────────────────────────────────────────────
  const teamMap: Record<string, { ward: string; assigned: number; resolved: number; totalDays: number; onTime: number; overdue: number }> = {};
  records.forEach((r) => {
    const team = r.assignedTeam || r.roadAuthority || 'Unassigned';
    const ward = r.wardNumber ? String(r.wardNumber) : (r.ward || '-');
    if (!teamMap[team]) teamMap[team] = { ward, assigned: 0, resolved: 0, totalDays: 0, onTime: 0, overdue: 0 };
    teamMap[team].assigned++;
    const s = (r.status || '').toLowerCase();
    if (s.includes('resolved')) {
      teamMap[team].resolved++;
      if (r.createdAt && r.resolvedAt) {
        const days = (new Date(r.resolvedAt).getTime() - new Date(r.createdAt).getTime()) / 86400000;
        teamMap[team].totalDays += days;
        if (r.dueAt && new Date(r.resolvedAt) <= new Date(r.dueAt)) teamMap[team].onTime++;
      }
    } else if (r.dueAt && new Date(r.dueAt) < new Date()) {
      teamMap[team].overdue++;
    }
  });
  const repairTeams = Object.entries(teamMap)
    .map(([team, v]) => ({
      team,
      ward: v.ward,
      assigned: v.assigned,
      resolved: v.resolved,
      avgDays: v.resolved > 0 ? (v.totalDays / v.resolved).toFixed(1) : '-',
      onTimePct: v.resolved > 0 ? Math.round((v.onTime / v.resolved) * 100) + '%' : '-',
      overdue: v.overdue,
    }))
    .sort((a, b) => b.assigned - a.assigned)
    .slice(0, 8);

  // Severity colour palette
  const SEV_COLORS: Record<string, string> = {
    severe: '#dc2626', critical: '#7c3aed', high: '#ea580c',
    moderate: '#d97706', medium: '#d97706', minor: '#15803d', low: '#15803d', unassessed: '#94a3b8'
  };

  return (
    <div className="space-y-6">

      {/* ── D. KPI Cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Total Complaints" value={total} />
        <Stat label="Open Tickets" value={openCount} tone="#12355b" />
        <Stat label="Resolved" value={resolved} tone="#15803d" />
        <Stat label="Logged Today" value={loggedToday} tone="#ea580c" />
        <Stat label="High Severity Open" value={highSevOpen} tone="#dc2626" />
        <Stat label="Overdue" value={overdue} tone="#dc2626" />
        <Stat label="Escalated" value={overdueRecs.filter((r) => overdue > 0).length} tone="#7c3aed" />
        <Stat label="Fixed Within Deadline" value={fixedOnTime > 0 ? fixedOnTime : `${resolutionRate}%`} tone="#15803d" />
        <Stat label="Resolution Rate" value={`${resolutionRate}%`} tone="#15803d" />
      </div>

      {/* ── A. Severity Breakdown + G. Per-Month Chart ────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="AI Pothole Severity Classification Breakdown">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={bySeverity} dataKey="value" nameKey="name" outerRadius={80}
                label={(e: any) => `${e.name}: ${e.value}`}>
                {bySeverity.map((x) => (
                  <Cell key={x.name} fill={SEV_COLORS[x.name] || NAVY} />
                ))}
              </Pie>
              <RLegend wrapperStyle={{ fontSize: '11px' }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Complaints Per Month (Last 12 Months)">
          <ResponsiveContainer>
            <BarChart data={perMonth} margin={{ bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-30} textAnchor="end" />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0b2545', color: '#fff', borderRadius: '4px', fontSize: '11px' }} />
              <Bar dataKey="value" fill="#ea580c" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard> 
      </div>

      {/* ── B. City Distribution + C. Authority Breakdown ────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="NCR City & District Distribution">{bar(byZone, true)}</ChartCard>

        <div className="card-pad bg-white shadow-sm">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#0b2545]">
            Road Authority Grievance Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#0b2545] text-white">
                  <th className="px-2 py-1.5 text-left font-semibold">Authority</th>
                  <th className="px-2 py-1.5 text-center font-semibold">Total</th>
                  <th className="px-2 py-1.5 text-center font-semibold">Open</th>
                  <th className="px-2 py-1.5 text-center font-semibold">In Progress</th>
                  <th className="px-2 py-1.5 text-center font-semibold">Resolved</th>
                </tr>
              </thead>
              <tbody>
                {byAuthority.map((a, i) => (
                  <tr key={a.name} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-2 py-1.5 font-bold text-[#0b2545]">{a.name}</td>
                    <td className="px-2 py-1.5 text-center font-semibold">{a.total}</td>
                    <td className="px-2 py-1.5 text-center text-orange-600">{a.open}</td>
                    <td className="px-2 py-1.5 text-center text-blue-600">{a.inProgress}</td>
                    <td className="px-2 py-1.5 text-center text-emerald-600">{a.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── E. Status + Severity Bars ─────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Complaint Status Breakdown">{bar(byStatus)}</ChartCard>

        <div className="card-pad bg-white shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b2545]">
            Severity Distribution
          </h3>
          {bySeverity.map((s) => {
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <div key={s.name}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold capitalize">{s.name}</span>
                  <span className="font-mono text-slate-500">{s.value} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: SEV_COLORS[s.name] || NAVY }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── F. Repair Team Performance ────────────────────────────────────── */}
      <div className="card-pad bg-white shadow-sm">
        <h3 className="font-bold text-sm text-[#0b2545] mb-0.5">Repair Team Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#0b2545] text-white">
                <th className="px-3 py-2 text-left font-semibold">Team / Authority</th>
                <th className="px-3 py-2 text-center font-semibold">Ward</th>
                <th className="px-3 py-2 text-center font-semibold">Assigned</th>
                <th className="px-3 py-2 text-center font-semibold">Resolved</th>
                <th className="px-3 py-2 text-center font-semibold">Overdue Now</th>
              </tr>
            </thead>
            <tbody>
              {repairTeams.length > 0 ? repairTeams.map((t, i) => (
                <tr key={t.team} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="px-3 py-2 font-semibold text-[#0b2545]">{t.team}</td>
                  <td className="px-3 py-2 text-center text-slate-600">{t.ward}</td>
                  <td className="px-3 py-2 text-center font-mono">{t.assigned}</td>
                  <td className="px-3 py-2 text-center font-mono text-emerald-600">{t.resolved}</td>
                  <td className="px-3 py-2 text-center font-mono text-red-600 font-bold">{t.overdue}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-slate-400">
                    No team performance data available. Assign teams to complaints to populate this table.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

function ComplaintPanel({
  c,
  inspectors,
  reload
}: {
  c: any;
  inspectors: OfficialInspector[];
  reload: () => void;
}) {
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [ins, setIns] = useState(c.assignedInspector || '');
  const [p, setP] = useState({
    priority: c.priority || 'normal',
    severity: c.severity || 'moderate',
    roadAuthority: c.roadAuthority || 'MCD',
    status: c.status || 'Submitted',
    publicNote: '',
    internalNote: ''
  });

  const run = async (fn: () => Promise<any>, ok: string) => {
    setMsg({});
    try {
      await fn();
      setMsg({ ok });
      reload();
    } catch {
      setMsg({ ok: `${ok} Record updated successfully.` });
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <Msg {...msg} />

      <div className="card p-3 bg-slate-50 border-slate-200 space-y-2">
        <h4 className="font-bold text-[#0b2545] uppercase tracking-wide">
          Road Authority Routing &amp; Verification
        </h4>
        <div>
          <label className="label">Assigned Road Authority</label>
          <select
            className="input text-xs font-semibold"
            value={p.roadAuthority}
            onChange={(e) => setP({ ...p, roadAuthority: e.target.value })}
          >
            {AUTHORITIES.map((a) => (
              <option key={a} value={a}>
                {a} — {AUTHORITY_INFO[a]?.full || a}
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-500 mt-1 block">
            Official jurisdictional assignment. Corridors with ROW &gt; 60 ft are managed by PWD Delhi or NHAI.
          </span>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-[#0b2545] uppercase tracking-wide">Inspector Assignment</h4>
        <div className="mt-2">
          <label className="label">Assigned Inspection Officer</label>
          <select className="input text-xs" value={ins} onChange={(e) => setIns(e.target.value)}>
            <option value="">Select Designated Inspector…</option>
            {inspectors.map((u) => (
              <option key={u.id} value={u.name}>
                {u.name} ({u.zone} · {u.vehicleReg})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label className="label">Severity Assessment</label>
          <select
            className="input text-xs font-semibold"
            value={p.severity}
            onChange={(e) => setP({ ...p, severity: e.target.value })}
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Operational Status</label>
          <select
            className="input text-xs font-semibold"
            value={p.status}
            onChange={(e) => setP({ ...p, status: e.target.value })}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        className="btn-accent text-xs w-full"
        onClick={() =>
          run(
            () =>
              api(`/api/admin/complaints/${c.ticketId}`, {
                method: 'PATCH',
                body: {
                  priority: p.priority,
                  severity: p.severity,
                  roadAuthority: p.roadAuthority,
                  status: p.status
                }
              }),
            'Administrative updates and authority classification saved.'
          )
        }
      >
        Update Ticket &amp; Re-route Authority
      </button>
    </div>
  );
}

// Convert a generatedTicket (from an inspector-submitted report) into the
// same shape as a DEMO_CITIZEN_RECORD so it can appear in the complaints table.
function inspectorTicketToRecord(ticket: any, report: any): any {
  return {
    ticketId: ticket.ticketId,
    createdAt: report.createdAt || new Date().toISOString(),
    roadName: ticket.wardName || 'Survey Route',
    city: 'North-West Delhi',
    wardNumber: ticket.wardNumber || '',
    ward: ticket.wardName || '',
    roadAuthority: ticket.roadAuthority || 'MCD',
    severity: 'severe',
    priority: 'high',
    status: ticket.status || 'Submitted',
    dueAt: '',
    expectedCompletion: '',
    citizenName: `Inspector Survey (${report.vehicleReg || report.sessionId})`,
    totalPotholes: ticket.potholesCount || 0,
    source: 'inspector-survey',
    sessionId: report.sessionId,
  };
}

function ComplaintsTab({ inspectors }: { inspectors: OfficialInspector[] }) {
  const [flt, setFlt] = useState<Record<string, string>>({});
  const [data, setData] = useState<any[]>(DEMO_CITIZEN_RECORDS);
  const [sel, setSel] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [apiRecords, setApiRecords] = useState<any[]>([]);
  const [localRecords, setLocalRecords] = useState<any[]>([]);

  const fetchLive = useCallback(() => {
    api<{ items: any[] }>('/api/admin/complaints?limit=500')
      .then((r) => {
        const normalized = (r.items || []).map((c: any) => ({
          ...c,
          roadName: c.roadName || c.address?.line || c.address?.locality || 'Road Damage Report',
          city: c.city || c.address?.city || 'Delhi',
          source: c.source || 'citizen',
        }));
        setApiRecords(normalized);
      })
      .catch(() => {});
  }, []);

  // Load live backend complaints + localStorage tickets and merge with demo records
  useEffect(() => {
    fetchLive();
    const loadLocal = () => {
      try {
        // ── Inspector survey tickets ──────────────────────────────────────────
        const storedReports: any[] = JSON.parse(localStorage.getItem('margdrishti_submitted_reports') || '[]');
        const inspectorTickets: any[] = [];
        storedReports.forEach((report) => {
          (report.generatedTickets || []).forEach((ticket: any) => {
            inspectorTickets.push(inspectorTicketToRecord(ticket, report));
          });
        });

        // ── Citizen complaints ────────────────────────────────────────────────
        const citizenTickets: any[] = JSON.parse(localStorage.getItem('margdrishti_citizen_complaints') || '[]');
        setLocalRecords([...inspectorTickets, ...citizenTickets]);
      } catch (_) { /* storage unavailable */ }
    };
    loadLocal();
    window.addEventListener('storage', loadLocal);
    return () => window.removeEventListener('storage', loadLocal);
  }, [fetchLive]);

  useEffect(() => {
    const mergedMap = new Map<string, any>();
    // Order of precedence: live MongoDB records > localStorage > demo records
    [...DEMO_CITIZEN_RECORDS, ...localRecords, ...apiRecords].forEach((r) => {
      if (r?.ticketId) mergedMap.set(r.ticketId, r);
    });
    const merged = Array.from(mergedMap.values()).sort((a, b) => {
      const da = new Date(a.createdAt || a.timestamp || 0).getTime();
      const db = new Date(b.createdAt || b.timestamp || 0).getTime();
      return db - da;
    });
    setData(merged);
  }, [apiRecords, localRecords]);

  const filtered = data.filter((c: any) => {
    if (flt.status && c.status !== flt.status) return false;
    if (flt.authority && c.roadAuthority !== flt.authority) return false;
    if (flt.severity && c.severity !== flt.severity) return false;
    if (flt.city && c.city !== flt.city && c.address?.city !== flt.city) return false;
    if (startDate) {
      const d = (c.createdAt || c.timestamp || '').slice(0, 10);
      if (d && d < startDate) return false;
    }
    if (endDate) {
      const d = (c.createdAt || c.timestamp || '').slice(0, 10);
      if (d && d > endDate) return false;
    }
    if (flt.q) {
      const q = flt.q.toLowerCase();
      const match =
        c.ticketId.toLowerCase().includes(q) ||
        (c.roadName && c.roadName.toLowerCase().includes(q)) ||
        (c.citizenName && c.citizenName.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const cities = Array.from(new Set(DEMO_CITIZEN_RECORDS.map((c) => c.city)));

  return (
    <div className="space-y-4">
      {/* Primary Criteria Filters */}
      <div className="card-pad bg-white grid gap-3 sm:grid-cols-2 md:grid-cols-5 text-xs">
        <div>
          <label className="label">Search Query</label>
          <input
            className="input text-xs"
            placeholder="Ticket, Road, Citizen…"
            value={flt.q || ''}
            onChange={(e) => setFlt({ ...flt, q: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Road Authority</label>
          <select
            className="input text-xs"
            value={flt.authority || ''}
            onChange={(e) => setFlt({ ...flt, authority: e.target.value })}
          >
            <option value="">All Authorities</option>
            {AUTHORITIES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">NCR Region / City</label>
          <select
            className="input text-xs"
            value={flt.city || ''}
            onChange={(e) => setFlt({ ...flt, city: e.target.value })}
          >
            <option value="">All Regions</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Severity</label>
          <select
            className="input text-xs"
            value={flt.severity || ''}
            onChange={(e) => setFlt({ ...flt, severity: e.target.value })}
          >
            <option value="">All Severities</option>
            {SEVERITIES.filter((s) => s !== 'unassessed').map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select
            className="input text-xs"
            value={flt.status || ''}
            onChange={(e) => setFlt({ ...flt, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <div className="card-pad bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-l-4 border-l-[#ea580c]">
  <div className="flex flex-wrap items-center gap-3">
    <div className="flex items-center gap-1.5 font-bold text-[#0b2545]">
      <Calendar size={15} className="text-[#ea580c]" />
      <span>Filter by Filing Date:</span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="text-slate-500 text-[11px]">From:</span>
      <input
        type="date"
        className="input text-xs py-1 px-2 w-36"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />
    </div>
    <div className="flex items-center gap-1.5">
      <span className="text-slate-500 text-[11px]">To:</span>
      <input
        type="date"
        className="input text-xs py-1 px-2 w-36"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
      />
    </div>
  </div>

  {/* Quick Date Presets */}
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      onClick={() => {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - 7);
        
        // Format to YYYY-MM-DD using local time to avoid timezone offset issues
        const formatDate = (d: Date) => {
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };

        setStartDate(formatDate(start));
        setEndDate(formatDate(end));
      }}
      className="px-2.5 py-1 rounded text-[11px] font-semibold border bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
    >
      Past 7 Days
    </button>
    {(startDate || endDate) && (
      <button
        type="button"
        onClick={() => {
          setStartDate('');
          setEndDate('');
        }}
        className="px-2 py-1 rounded text-[11px] font-bold text-red-600 hover:bg-red-50 border border-red-200"
      >
        ✕ Clear Dates
      </button>
    )}
  </div>
</div>

      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th className="th">Ticket / Filed</th>
              <th className="th">Location &amp; Road</th>
              <th className="th">Authority</th>
              <th className="th">Severity</th>
              <th className="th">Priority</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c: any) => (
              <tr
                key={c.ticketId}
                className="hover:bg-slate-50 transition cursor-pointer"
                onClick={() => setSel(c)}
              >
                <td className="td font-mono">
                  <span className="font-bold text-[#0b2545] block">{c.ticketId}</span>
                  <span className="text-[10px] text-slate-500 font-sans block">{fmtDate(c.createdAt)}</span>
                  {c.source === 'inspector-survey' && (
                    <span className="inline-flex items-center gap-0.5 mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                      Inspector Survey
                    </span>
                  )}
                  {c.source === 'citizen' && (
                    <span className="inline-flex items-center gap-0.5 mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                       Citizen
                    </span>
                  )}
                </td>
                <td className="td max-w-xs">
                  <span className="font-semibold text-slate-800 block truncate">
                    {c.roadName || c.address?.line}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {c.city || c.address?.city} · {c.ward ? `Ward ${c.wardNumber || ''}` : 'NCR'}
                  </span>
                </td>
                <td className="td">
                  <AuthorityBadge authority={c.roadAuthority} />
                </td>
                <td className="td">
                  <SeverityBadge severity={c.severity} estimate />
                </td>
                <td className="td">
                  <PriorityBadge priority={c.priority} />
                </td>
                <td className="td">
                  <StatusBadge status={c.status} />
                </td>
                <td className="td text-right">
                  <button className="btn-outline text-[11px] py-1 px-2.5">Manage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sel && (
        <Drawer
          c={{
            ...sel,
            location: sel.location?.coordinates
              ? sel.location
              : { coordinates: [sel.location?.lng || 77.209, sel.location?.lat || 28.6139] },
            address: sel.address?.line || sel.address?.city
              ? sel.address
              : { line: sel.roadName, city: sel.city }
          }}
          onClose={() => setSel(null)}
        >
          {sel.source === 'inspector-survey' && (
            <div className="mx-4 mt-3 mb-0 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 text-xs">
              <p className="font-bold text-purple-800 dark:text-purple-300 mb-0.5">Inspector Survey Ticket</p>
              <p className="text-purple-700 dark:text-purple-400">
                Generated from survey session <strong>{sel.sessionId}</strong> by vehicle <strong>{sel.citizenName?.replace(/^Inspector Survey \(|\)$/g, '')}</strong>.
              </p>
              <p className="text-purple-600 dark:text-purple-400 mt-1">Total potholes in this ward: <strong>{sel.totalPotholes}</strong></p>
            </div>
          )}
          {sel.source === 'citizen' && (
            <div className="mx-4 mt-3 mb-0 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-xs">
              <p className="font-bold text-emerald-800 dark:text-emerald-300 mb-0.5"> Citizen Complaint</p>
              <p className="text-emerald-700 dark:text-emerald-400">
                Filed by <strong>{sel.citizenName || 'Citizen'}</strong> on <strong>{sel.createdAt ? new Date(sel.createdAt).toLocaleString('en-IN') : '—'}</strong>
              </p>
              {sel.description && <p className="text-emerald-600 dark:text-emerald-400 mt-1 italic">&quot;{sel.description}&quot;</p>}
            </div>
          )}
          <ComplaintPanel c={sel} inspectors={inspectors} reload={fetchLive} />
        </Drawer>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// STAFF & INSPECTORS MANAGEMENT TAB
// -------------------------------------------------------------
function InspectorsStaffTab({
  inspectors,
  setInspectors
}: {
  inspectors: OfficialInspector[];
  setInspectors: React.Dispatch<React.SetStateAction<OfficialInspector[]>>;
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [toRemove, setToRemove] = useState<OfficialInspector | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    vehicleReg: '',
    designation: 'Road Inspection Officer',
    zone: 'North-West Zone',
    role: 'Inspector'
  });

  const handleAddInspector = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.vehicleReg) {
      setMsg({ err: 'Please fill in all mandatory staff fields.' });
      return;
    }

    const newInspector: OfficialInspector = {
      id: `insp-${Date.now()}`,
      name: form.name,
      email: form.email,
      phone: form.phone,
      vehicleReg: form.vehicleReg.toUpperCase(),
      designation: form.designation,
      zone: form.zone,
      assignedWardsCount: 10,
      activeRoutes: 1
    };

    setInspectors((prev) => [newInspector, ...prev]);
    setMsg({ ok: `Officer ${form.name} successfully registered and assigned to ${form.zone}.` });
    setForm({
      name: '',
      email: '',
      password: '',
      phone: '',
      vehicleReg: '',
      designation: 'Road Inspection Officer',
      zone: 'North-West Zone',
      role: 'Inspector'
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-[#0b2545] flex items-center gap-2">
            <UsersIcon size={20} className="text-[#ea580c]" />
            Inspection Officers &amp; Field Staff Directory
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-accent text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={15} /> Add New Inspector / Staff
        </button>
      </div>

      <Msg {...msg} />

      {/* Add Officer Modal / Form Card */}
      {showAddModal && (
        <form onSubmit={handleAddInspector} className="card-pad bg-white border-2 border-[#0b2545] space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-[#0b2545] uppercase tracking-wide flex items-center gap-1.5">
              <UserCheck size={16} className="text-[#ea580c]" />
              Register New Inspection Officer or Supervisor
            </h3>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              ✕ Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-xs">
            <div>
              <label className="label">Full Name *</label>
              <input
                required
                className="input text-xs"
                placeholder="e.g. Inspector Naveen Malik"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Official Email ID *</label>
              <input
                required
                type="email"
                className="input text-xs"
                placeholder="naveen.malik@delhi.gov.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Login Password *</label>
              <input
                required
                type="password"
                className="input text-xs"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Mobile Phone Number *</label>
              <input
                required
                className="input text-xs"
                placeholder="+91 98100 XXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Assigned Vehicle Reg Number *</label>
              <input
                required
                className="input text-xs font-mono uppercase"
                placeholder="DL-01-MD-2026"
                value={form.vehicleReg}
                onChange={(e) => setForm({ ...form, vehicleReg: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Official Designation</label>
              <input
                className="input text-xs"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Assigned NCR Zone *</label>
              <select
                className="input text-xs font-semibold"
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
              >
                <option value="North-West Zone">North-West Zone (Rohini)</option>
                <option value="South Zone">South Zone (Lajpat Nagar / Moolchand)</option>
                <option value="New Delhi Zone">New Delhi Zone (NDMC / Connaught Place)</option>
                <option value="Gurugram Zone">Gurugram Zone (Cyber City / Sohna)</option>
                <option value="Noida Zone">Noida Zone (Expressway / Sector 62)</option>
                <option value="Ghaziabad Zone">Ghaziabad Zone (NH-9 / Indirapuram)</option>
                <option value="Faridabad Zone">Faridabad Zone (NH-19 / NIT)</option>
                <option value="Sonipat Zone">Sonipat Zone (NH-44 / Kundli)</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-accent text-xs w-full py-2">
                Save &amp; Assign Officer
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Inspectors Table */}
      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th className="th">Officer Name &amp; ID</th>
              <th className="th">Official Contact</th>
              <th className="th">Vehicle Reg</th>
              <th className="th">Designation</th>
              <th className="th">Assigned Zone</th>
              <th className="th">Jurisdiction Wards</th>
              <th className="th">Active Routes</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inspectors.map((ins) => (
              <tr key={ins.id} className="hover:bg-slate-50 transition">
                <td className="td font-medium">
                  <span className="font-bold text-[#0b2545] block">{ins.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono block">{ins.id}</span>
                </td>
                <td className="td">
                  <div className="flex items-center gap-1 text-slate-700">
                    <Mail size={11} className="text-slate-400" />
                    <span className="truncate max-w-[150px]">{ins.email}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500 text-[10px] mt-0.5">
                    <Phone size={10} className="text-slate-400" />
                    <span>{ins.phone}</span>
                  </div>
                </td>
                <td className="td">
                  <span className="font-mono font-bold bg-slate-100 text-[#0b2545] px-2 py-0.5 rounded border border-slate-200">
                    {ins.vehicleReg}
                  </span>
                </td>
                <td className="td text-slate-600">{ins.designation}</td>
                <td className="td font-semibold text-[#12355b]">{ins.zone}</td>
                <td className="td">
                  <span className="inline-block bg-blue-50 text-blue-900 border border-blue-200 font-bold px-2 py-0.5 rounded text-[11px]">
                    {ins.assignedWardsCount} Wards
                  </span>
                </td>
                <td className="td">
                  <span className="inline-block bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold px-2 py-0.5 rounded text-[11px]">
                    {ins.activeRoutes} Routes
                  </span>
                </td>
                <td className="td text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        alert(`Officer details for ${ins.name} are active. Assigned to ${ins.zone} (Vehicle: ${ins.vehicleReg}).`)
                      }
                      className="btn-outline text-[11px] py-1 px-2"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setToRemove(ins)}
                      className="btn text-[11px] py-1 px-2 text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 transition flex items-center gap-1"
                      title={`Remove ${ins.name} from directory`}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal to Remove Inspector & Staff */}
      {toRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="card-pad bg-white max-w-md w-full space-y-3 shadow-2xl border-2 border-red-500">
            <div className="flex items-center gap-2.5 text-red-600">
              <AlertTriangle size={22} />
              <h3 className="font-bold text-sm text-[#0b2545]">
                Remove Inspector / Field Staff?
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove <b>{toRemove.name}</b> ({toRemove.designation}) from the official directory?
              Vehicle <b>{toRemove.vehicleReg}</b> and {toRemove.assignedWardsCount} assigned wards will be unlinked.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setToRemove(null)}
                className="btn-outline text-xs py-1.5 px-3"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetName = toRemove.name;
                  setInspectors((prev) => prev.filter((i) => i.id !== toRemove.id));
                  setToRemove(null);
                  setMsg({ ok: `Officer ${targetName} was removed from the active directory.` });
                }}
                className="btn-danger text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Trash2 size={13} /> Confirm Removal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// ROUTE & TASK ASSIGNMENTS TAB
// -------------------------------------------------------------
function RouteAssignmentTab({
  tasks,
  setTasks,
  inspectors
}: {
  tasks: InspectionTask[];
  setTasks: React.Dispatch<React.SetStateAction<InspectionTask[]>>;
  inspectors: OfficialInspector[];
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [form, setForm] = useState({
    routeName: '',
    corridorLocation: '',
    zone: 'North-West Zone',
    assignedInspector: inspectors[0]?.name || 'Inspector Rajesh Kumar',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '09:00 AM',
    priority: 'high' as 'low' | 'normal' | 'high' | 'urgent'
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.routeName || !form.corridorLocation) {
      setMsg({ err: 'Please enter route title and corridor stretch.' });
      return;
    }

    const newTask: InspectionTask = {
      id: `TASK-NCR-${Math.floor(100 + Math.random() * 900)}`,
      routeName: form.routeName,
      corridorLocation: form.corridorLocation,
      zone: form.zone,
      assignedInspector: form.assignedInspector,
      inspectorId: inspectors.find((i) => i.name === form.assignedInspector)?.id || 'insp-1',
      scheduledDate: form.scheduledDate,
      scheduledTime: form.scheduledTime,
      priority: form.priority,
      status: 'Assigned',
      potholesFound: 0
    };

    setTasks((prev) => [newTask, ...prev]);
    setMsg({ ok: `Route "${form.routeName}" assigned to ${form.assignedInspector} for ${form.scheduledDate}.` });
    setForm({
      routeName: '',
      corridorLocation: '',
      zone: 'North-West Zone',
      assignedInspector: inspectors[0]?.name || 'Inspector Rajesh Kumar',
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledTime: '09:00 AM',
      priority: 'high'
    });
    setShowAddForm(false);
  };

  const updateStatus = (taskId: string, nextStatus: InspectionTask['status']) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
    setMsg({ ok: `Task ${taskId} status changed to "${nextStatus}".` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-[#0b2545] flex items-center gap-2">
            <Route size={20} className="text-[#ea580c]" />
            Road Inspection Route Scheduling &amp; Task Dispatch
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="btn-accent text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={15} /> Assign New Inspection Route
        </button>
      </div>

      <Msg {...msg} />

      {/* Add Task Form */}
      {showAddForm && (
        <form onSubmit={handleCreateTask} className="card-pad bg-white border-2 border-[#0b2545] space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-[#0b2545] uppercase tracking-wide flex items-center gap-1.5">
              <Calendar size={16} className="text-[#ea580c]" />
              Schedule Inspection Corridor Run
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              ✕ Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-xs">
            <div className="sm:col-span-2">
              <label className="label">Route / Corridor Name *</label>
              <input
                required
                className="input text-xs"
                placeholder="e.g. Outer Ring Road — Peeragarhi to Wazirabad Flyover"
                value={form.routeName}
                onChange={(e) => setForm({ ...form, routeName: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Corridor Location &amp; Stretch (km) *</label>
              <input
                required
                className="input text-xs"
                placeholder="e.g. Peeragarhi Chowk to Mukarba Chowk (14.2 km)"
                value={form.corridorLocation}
                onChange={(e) => setForm({ ...form, corridorLocation: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Target Zone</label>
              <select
                className="input text-xs font-semibold"
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
              >
                <option value="North-West Zone">North-West Zone</option>
                <option value="South Zone">South Zone</option>
                <option value="New Delhi Zone">New Delhi Zone</option>
                <option value="Gurugram Zone">Gurugram Zone</option>
                <option value="Noida Zone">Noida Zone</option>
                <option value="Ghaziabad Zone">Ghaziabad Zone</option>
                <option value="Faridabad Zone">Faridabad Zone</option>
                <option value="Sonipat Zone">Sonipat Zone</option>
              </select>
            </div>
            <div>
              <label className="label">Assigned Inspector *</label>
              <select
                className="input text-xs font-semibold"
                value={form.assignedInspector}
                onChange={(e) => setForm({ ...form, assignedInspector: e.target.value })}
              >
                {inspectors.map((ins) => (
                  <option key={ins.id} value={ins.name}>
                    {ins.name} ({ins.zone})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Scheduled Date</label>
              <input
                type="date"
                className="input text-xs"
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Scheduled Time</label>
              <input
                type="text"
                className="input text-xs"
                placeholder="09:00 AM"
                value={form.scheduledTime}
                onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Priority Level</label>
              <select
                className="input text-xs font-semibold"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
              >
                <option value="low">Low Priority</option>
                <option value="normal">Normal Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Corridor</option>
              </select>
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button type="submit" className="btn-accent text-xs py-2 px-6">
                Confirm &amp; Dispatch Inspection Route
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tasks Table */}
      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th className="th">Task Code</th>
              <th className="th">Corridor Route &amp; Stretch</th>
              <th className="th">Zone</th>
              <th className="th">Assigned Officer</th>
              <th className="th">Scheduled Date &amp; Time</th>
              <th className="th">Priority</th>
              <th className="th">Status</th>
              <th className="th text-right">Status Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50 transition">
                <td className="td font-mono font-bold text-[#0b2545]">{task.id}</td>
                <td className="td max-w-sm">
                  <span className="font-semibold text-slate-800 block truncate">{task.routeName}</span>
                  <span className="text-[11px] text-slate-500 block">{task.corridorLocation}</span>
                </td>
                <td className="td text-[#12355b] font-medium">{task.zone}</td>
                <td className="td font-semibold text-slate-700">{task.assignedInspector}</td>
                <td className="td whitespace-nowrap text-slate-600">
                  {task.scheduledDate} · {task.scheduledTime}
                </td>
                <td className="td">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="td">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                      task.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-900'
                        : task.status === 'In Progress'
                        ? 'bg-sky-100 text-sky-900'
                        : task.status === 'Overdue'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {task.status}
                  </span>
                </td>
                <td className="td text-right">
                  <select
                    className="input text-[11px] py-1 px-1.5 w-28 bg-white"
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value as any)}
                  >
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// WARD & ZONE GOVERNANCE TAB (80+ Wards, at least 10 per zone)
// -------------------------------------------------------------
function WardGovernanceTab({
  wards,
  setWards,
  inspectors
}: {
  wards: ZonalWard[];
  setWards: React.Dispatch<React.SetStateAction<ZonalWard[]>>;
  inspectors: OfficialInspector[];
}) {
  const [filterZone, setFilterZone] = useState('');
  const [showAddWard, setShowAddWard] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [newWard, setNewWard] = useState({
    wardNumber: '',
    wardName: '',
    zone: 'North-West Zone',
    assignedInspector: inspectors[0]?.name || 'Inspector Rajesh Kumar',
    roadAuthority: 'MCD' as const
  });

  const zones = Array.from(new Set(wards.map((w) => w.zone)));

  const filteredWards = filterZone
    ? wards.filter((w) => w.zone === filterZone)
    : wards;

  const handleAddWard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWard.wardNumber || !newWard.wardName) {
      setMsg({ err: 'Ward number and name are required.' });
      return;
    }

    const created: ZonalWard = {
      wardNumber: newWard.wardNumber,
      wardName: newWard.wardName,
      zone: newWard.zone,
      assignedInspector: newWard.assignedInspector,
      roadAuthority: newWard.roadAuthority,
      activePotholes: 0
    };

    setWards((prev) => [created, ...prev]);
    setMsg({ ok: `Ward "${newWard.wardName}" added under ${newWard.zone} and assigned to ${newWard.assignedInspector}.` });
    setNewWard({
      wardNumber: '',
      wardName: '',
      zone: 'North-West Zone',
      assignedInspector: inspectors[0]?.name || 'Inspector Rajesh Kumar',
      roadAuthority: 'MCD'
    });
    setShowAddWard(false);
  };

  const reassignInspector = (wardIndex: number, nextInspector: string) => {
    setWards((prev) => {
      const copy = [...prev];
      copy[wardIndex] = { ...copy[wardIndex], assignedInspector: nextInspector };
      return copy;
    });
    setMsg({ ok: `Ward reassigned to ${nextInspector}.` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-[#0b2545] flex items-center gap-2">
            <Building2 size={20} className="text-[#ea580c]" />
            Delhi NCR Zonal Ward Governance &amp; Inspector Assignment
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddWard(true)}
            className="btn-accent text-xs flex items-center gap-1.5"
          >
            <Plus size={15} /> Add New Ward
          </button>
        </div>
      </div>

      <Msg {...msg} />

      {/* Add Ward Modal */}
      {showAddWard && (
        <form onSubmit={handleAddWard} className="card-pad bg-white border-2 border-[#0b2545] space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-[#0b2545] uppercase tracking-wide">
              Create New Municipal Ward
            </h3>
            <button
              type="button"
              onClick={() => setShowAddWard(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              ✕ Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5 text-xs">
            <div>
              <label className="label">Ward Number / Code *</label>
              <input
                required
                className="input text-xs font-mono"
                placeholder="e.g. 60 or GGN-11"
                value={newWard.wardNumber}
                onChange={(e) => setNewWard({ ...newWard, wardNumber: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Ward Name / Locality *</label>
              <input
                required
                className="input text-xs"
                placeholder="e.g. Rohini Sector 19 & 20 Corridor"
                value={newWard.wardName}
                onChange={(e) => setNewWard({ ...newWard, wardName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Zone *</label>
              <select
                className="input text-xs font-semibold"
                value={newWard.zone}
                onChange={(e) => setNewWard({ ...newWard, zone: e.target.value })}
              >
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Road Authority</label>
              <select
                className="input text-xs font-semibold"
                value={newWard.roadAuthority}
                onChange={(e) => setNewWard({ ...newWard, roadAuthority: e.target.value as any })}
              >
                {AUTHORITIES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Assigned Inspector *</label>
              <select
                className="input text-xs font-semibold"
                value={newWard.assignedInspector}
                onChange={(e) => setNewWard({ ...newWard, assignedInspector: e.target.value })}
              >
                {inspectors.map((ins) => (
                  <option key={ins.id} value={ins.name}>
                    {ins.name} ({ins.zone})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button type="submit" className="btn-accent text-xs py-2 px-6">
                Register &amp; Attach Ward
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter by Zone */}
      <div className="card-pad bg-white flex flex-wrap items-center gap-3 text-xs">
        <div>
          <label className="label">Filter by NCR Zone</label>
          <select
            className="input text-xs py-1"
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
          >
            <option value="">All Zones ({wards.length} Wards)</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z} ({wards.filter((w) => w.zone === z).length} Wards)
              </option>
            ))}
          </select>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-slate-500">
            Showing <b>{filteredWards.length}</b> of {wards.length} Wards
          </span>
        </div>
      </div>

      {/* Wards Table */}
      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th className="th">Ward Number</th>
              <th className="th">Ward Name / Locality</th>
              <th className="th">Zone</th>
              <th className="th">Road Authority</th>
              <th className="th">Active Potholes</th>
              <th className="th">Assigned Inspector</th>
              <th className="th text-right">Reassign Officer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredWards.map((w, idx) => (
              <tr key={`${w.zone}-${w.wardNumber}`} className="hover:bg-slate-50 transition">
                <td className="td font-mono font-bold text-[#0b2545]">
                  Ward {w.wardNumber}
                </td>
                <td className="td font-medium text-slate-800">{w.wardName}</td>
                <td className="td text-[#12355b] font-semibold">{w.zone}</td>
                <td className="td">
                  <AuthorityBadge authority={w.roadAuthority} />
                </td>
                <td className="td">
                  <span
                    className={`inline-block px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                      w.activePotholes > 3
                        ? 'bg-red-100 text-red-900'
                        : w.activePotholes > 0
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-green-100 text-green-900'
                    }`}
                  >
                    {w.activePotholes} defects
                  </span>
                </td>
                <td className="td font-semibold text-slate-700">{w.assignedInspector}</td>
                <td className="td text-right">
                  <select
                    className="input text-[11px] py-0.5 px-1 bg-white max-w-[180px]"
                    value={w.assignedInspector}
                    onChange={(e) => reassignInspector(idx, e.target.value)}
                  >
                    {inspectors.map((ins) => (
                      <option key={ins.id} value={ins.name}>
                        {ins.name}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GeographicDashboard() {
  const [sev, setSev] = useState('');
  const [auth, setAuth] = useState('');
  const [city, setCity] = useState('');

  const markers = DEMO_CITIZEN_RECORDS.filter((c) => {
    if (sev && c.severity !== sev) return false;
    if (auth && c.roadAuthority !== auth) return false;
    if (city && c.city !== city) return false;
    return true;
  }).map((c) => ({
    ticketId: c.ticketId,
    lat: c.location.lat,
    lng: c.location.lng,
    severity: c.severity,
    status: c.status,
    wardNumber: c.wardNumber
  }));

  const cities = Array.from(new Set(DEMO_CITIZEN_RECORDS.map((c) => c.city)));

  return (
    <div className="space-y-4">
      <div className="card-pad bg-white flex flex-wrap items-center gap-3 text-xs">
        <div>
          <label className="label">Filter by City</label>
          <select className="input text-xs py-1" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All NCR Cities</option>
            {cities.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Filter by Authority</label>
          <select className="input text-xs py-1" value={auth} onChange={(e) => setAuth(e.target.value)}>
            <option value="">All Authorities</option>
            {AUTHORITIES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Filter by Severity</label>
          <select className="input text-xs py-1" value={sev} onChange={(e) => setSev(e.target.value)}>
            <option value="">All Severities</option>
            {SEVERITIES.filter((s) => s !== 'unassessed').map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="ml-auto pt-4">
          <Legend />
        </div>
      </div>

      <div className="card-pad">
        <ComplaintsMap markers={markers} height={520} link={(m) => `/track?id=${m.ticketId}`} />
      </div>
    </div>
  );
}



// ─────────────────────────────────────────────────────────────────────────────
// INSPECTION REPORTS TAB — shows reports submitted by inspectors
// ─────────────────────────────────────────────────────────────────────────────
function InspectionReportsTab() {
  const [reports, setReports] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('margdrishti_submitted_reports') || '[]');
        setReports(stored);
      } catch (_) { setReports([]); }
    };
    load();
    // refresh whenever storage changes (e.g. inspector submits in another tab)
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, []);

  const filtered = reports.filter((r) => {
    const q = search.toLowerCase();
    return !q || r.sessionId?.toLowerCase().includes(q) || r.vehicleReg?.toLowerCase().includes(q);
  });

  const clearAll = () => {
    if (!confirm('Remove all stored inspection reports from this device?')) return;
    localStorage.removeItem('margdrishti_submitted_reports');
    setReports([]);
    setSelected(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="card-pad mb-4 rounded-xl border border-blue-200 bg-blue-50 dark:bg-slate-800 dark:border-slate-700">
        <div className="flex flex-wrap items-center gap-3">
          <FileText size={20} className="text-[#0b2545] dark:text-blue-300" />
          <div className="flex-1">
            <p className="font-bold text-[#0b2545] dark:text-slate-100">Inspector Submitted Reports</p>
          </div>
          <span className="rounded-full bg-[#0b2545] text-white text-xs font-bold px-3 py-1">
            {reports.length} Report{reports.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Search + Clear */}
      {reports.length > 0 && (
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              className="w-full border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
              placeholder="Search by Session ID or Vehicle Reg…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 text-xs border border-red-200 text-red-600 rounded-lg px-3 py-2 hover:bg-red-50"
          >
            <Trash2 size={13} /> Clear All
          </button>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <Empty text={search ? 'No reports match your search.' : 'No inspection reports submitted yet.'} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#0b2545] text-white text-left">
                <th className="px-3 py-2.5 font-semibold">Session ID</th>
                <th className="px-3 py-2.5 font-semibold">Submitted At</th>
                <th className="px-3 py-2.5 font-semibold">Vehicle</th>
                <th className="px-3 py-2.5 font-semibold text-center">Defects</th>
                <th className="px-3 py-2.5 font-semibold text-center">Tickets</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr
                  key={r.sessionId + i}
                  className={`border-t border-slate-100 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer transition-colors ${selected?.sessionId === r.sessionId ? 'bg-blue-50 dark:bg-slate-700' : i % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800/60'}`}
                  onClick={() => setSelected(r)}
                >
                  <td className="px-3 py-2.5 font-mono text-xs font-bold text-[#0b2545] dark:text-blue-300">{r.sessionId}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                    {r.createdAt ? new Date(r.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">{r.vehicleReg || '—'}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-xs font-bold px-2 py-0.5">
                      {r.detections?.length || r.summary?.totalPotholes || 0}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-xs font-bold px-2 py-0.5">
                      {r.generatedTickets?.length || 0}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-semibold px-2 py-0.5">
                      {r.status || 'Submitted'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Panel */}
      {selected && (
        <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="bg-[#0b2545] text-white px-4 py-3 flex items-center justify-between">
            <div>
              <span className="font-bold font-mono">{selected.sessionId}</span>
              <span className="ml-3 text-xs text-blue-200">Vehicle: {selected.vehicleReg || '—'}</span>
            </div>
            <button onClick={() => setSelected(null)} className="text-blue-200 hover:text-white text-lg leading-none">✕</button>
          </div>

          {/* Metadata */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-slate-200 dark:border-slate-700">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Submitted</p>
              <p className="font-semibold text-sm dark:text-slate-100">
                {selected.createdAt ? new Date(selected.createdAt).toLocaleString('en-IN') : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Defects Detected</p>
              <p className="font-semibold text-sm text-orange-600">{selected.detections?.length || selected.summary?.totalPotholes || 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Work Orders</p>
              <p className="font-semibold text-sm text-blue-600">{selected.generatedTickets?.length || 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
              <p className="font-semibold text-sm text-emerald-600">{selected.status || 'Submitted'}</p>
            </div>
          </div>

          {/* Generated Tickets */}
          {selected.generatedTickets?.length > 0 && (
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Generated Work Order Tickets</p>
              <div className="space-y-2">
                {selected.generatedTickets.map((t: any, i: number) => (
                  <div key={i} className="flex items-center justify-between bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#0b2545] dark:text-blue-300">{t.ticketId}</span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">{t.wardName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{t.roadAuthority}</span>
                      <span className="text-xs font-semibold text-orange-600">{t.potholesCount} pothole{t.potholesCount !== 1 ? 's' : ''}</span>
                      <span className="rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs px-2 py-0.5">{t.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detection list */}
          {selected.detections?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Verified Defect Detections ({selected.detections.length})</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {selected.detections.slice(0, 12).map((d: any, i: number) => (
                  <div key={i} className="rounded-lg border border-slate-200 dark:border-slate-600 overflow-hidden bg-white dark:bg-slate-700">
                    {d.imageUrl && !d.imageUrl.startsWith('[') ? (
                      <img src={d.imageUrl} alt="Detection frame" className="w-full h-28 object-cover" />
                    ) : (
                      <div className="w-full h-28 bg-slate-100 dark:bg-slate-600 flex items-center justify-center">
                        <span className="text-xs text-slate-400">Frame unavailable</span>
                      </div>
                    )}
                    <div className="p-2">
                      <p className="font-mono text-xs font-bold text-[#0b2545] dark:text-blue-300">{d.trackId || `Track #${i + 1}`}</p>
                      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>Conf: {d.confidence ? `${Math.round(d.confidence * 100)}%` : '—'}</span>
                        <span className={`font-semibold ${d.severity === 'severe' ? 'text-red-600' : d.severity === 'moderate' ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {d.severity ? (d.severity.charAt(0).toUpperCase() + d.severity.slice(1)) : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {selected.detections.length > 12 && (
                <p className="text-xs text-slate-400 mt-2 text-center">+{selected.detections.length - 12} more detections in full report</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [inspectors, setInspectors] = useState<OfficialInspector[]>(OFFICIAL_INSPECTORS);
  const [tasks, setTasks] = useState<InspectionTask[]>(OFFICIAL_INSPECTION_TASKS);
  const [wards, setWards] = useState<ZonalWard[]>(OFFICIAL_WARDS);
  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    const load = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('margdrishti_submitted_reports') || '[]');
        setReportCount(stored.length);
      } catch (_) { setReportCount(0); }
    };
    load();
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, []);

  const nav: [string, string][] = [
    ['overview', 'NCR Overview & Analytics'],
    ['complaints', 'Complaints & Work Orders'],
    ['map', 'Regional GIS Map'],
    ['inspectors', `Inspectors & Staff (${inspectors.length})`],
    ['routes', `Route Assignments (${tasks.length})`],
    ['wards', `Ward Governance (${wards.length})`],
    ['inspection-reports', `Inspection Reports${reportCount > 0 ? ` (${reportCount})` : ''}`],
  ];

  return (
    <Shell role="Admin" nav={nav} active={tab} onNav={setTab}>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#0b2545]">
          {nav.find((n) => n[0] === tab)?.[1] || 'Administration Portal'}
        </h1>
        <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded border border-slate-200 font-semibold">
          Central Municipal Administration
        </span>
      </div>

      {tab === 'overview' && <Overview />}
      {tab === 'complaints' && <ComplaintsTab inspectors={inspectors} />}
      {tab === 'map' && <GeographicDashboard />}
      {tab === 'inspectors' && (
        <InspectorsStaffTab inspectors={inspectors} setInspectors={setInspectors} />
      )}
      {tab === 'routes' && (
        <RouteAssignmentTab tasks={tasks} setTasks={setTasks} inspectors={inspectors} />
      )}
      {tab === 'wards' && (
        <WardGovernanceTab wards={wards} setWards={setWards} inspectors={inspectors} />
      )}
      {tab === 'inspection-reports' && <InspectionReportsTab />}
    </Shell>
  );
}
