'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  PlusCircle,
  Filter,
  Eye,
  Info,
  Calendar,
  Shield,
  Layers
} from 'lucide-react';
import PublicShell from '@/components/layout/PublicShell';
import { SeverityBadge, StatusBadge, AuthorityBadge, PriorityBadge } from '@/components/Badges';
import { ComplaintsMap } from '@/components/maps/dynamic';
import { Drawer } from '@/components/dashboard/Bits';
import { DEMO_CITIZEN_RECORDS, DemoComplaint } from '@/lib/demoData';
import { AUTHORITIES, SEVERITIES, STATUSES, fmtDate } from '@/lib/constants';

export default function CitizenPortal() {
  const [selectedTicket, setSelectedTicket] = useState<DemoComplaint | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [authorityFilter, setAuthorityFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'reports' | 'map'>('reports');

  // Filter complaints
  const filtered = DEMO_CITIZEN_RECORDS.filter((c) => {
    if (statusFilter && c.status !== statusFilter) return false;
    if (authorityFilter && c.roadAuthority !== authorityFilter) return false;
    if (cityFilter && c.city !== cityFilter) return false;
    if (severityFilter && c.severity !== severityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        c.ticketId.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q) ||
        c.roadName.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Calculate statistics
  const total = DEMO_CITIZEN_RECORDS.length;
  const activeCount = DEMO_CITIZEN_RECORDS.filter(
    (c) => !['Resolved', 'Rejected'].includes(c.status)
  ).length;
  const resolvedCount = DEMO_CITIZEN_RECORDS.filter((c) => c.status === 'Resolved').length;
  const urgentCount = DEMO_CITIZEN_RECORDS.filter(
    (c) => ['critical', 'severe'].includes(c.severity) && c.status !== 'Resolved'
  ).length;

  const cities = Array.from(new Set(DEMO_CITIZEN_RECORDS.map((c) => c.city)));

  return (
    <PublicShell>
      <div className="container-x py-8 space-y-6">
        {/* Breadcrumb & Title */}
        <nav className="text-xs text-slate-500 flex items-center gap-1.5" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#0b2545]">Home</Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">Citizen Services Portal</span>
        </nav>

        {/* Header Block with Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-[#0b2545]">Citizen Road Grievance Portal</h1>
            <p className="mt-1 text-sm text-slate-600">
              Report damaged roads, monitor real-time AI assessments, and follow multi-authority municipal repairs across Delhi NCR.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/report" className="btn-accent text-xs flex items-center gap-1.5 shadow-sm">
              <PlusCircle size={15} />
              <span>Report New Damage</span>
            </Link>
            <Link href="/track" className="btn-outline text-xs flex items-center gap-1.5">
              <Search size={15} />
              <span>Track with Ticket ID</span>
            </Link>
          </div>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-pad border-t-4 border-t-[#0b2545]">
            <p className="text-2xl font-bold text-[#0b2545]">{total}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Total Grievances</p>
            <span className="text-[10px] text-slate-400">Delhi NCR Region</span>
          </div>
          <div className="card-pad border-t-4 border-t-[#f97316]">
            <p className="text-2xl font-bold text-[#ea580c]">{activeCount}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Active Complaints</p>
            <span className="text-[10px] text-amber-600 font-medium">Under Inspection / Repair</span>
          </div>
          <div className="card-pad border-t-4 border-t-[#15803d]">
            <p className="text-2xl font-bold text-[#15803d]">{resolvedCount}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Repairs Verified</p>
            <span className="text-[10px] text-green-700 font-medium">Resolved & Closed</span>
          </div>
          <div className="card-pad border-t-4 border-t-[#dc2626]">
            <p className="text-2xl font-bold text-[#dc2626]">{urgentCount}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">High / Urgent Priority</p>
            <span className="text-[10px] text-red-600 font-medium">Priority Action Queue</span>
          </div>
        </div>

        {/* Portal Tabs: Reports Table vs Interactive Damage Map */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'reports'
                ? 'border-[#ea580c] text-[#0b2545] font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText size={16} />
            <span>Complaint Records ({filtered.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'map'
                ? 'border-[#ea580c] text-[#0b2545] font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin size={16} />
            <span>NCR Road Damage Map</span>
          </button>
        </div>

        {/* Filters Row */}
        <div className="card-pad bg-white space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <Filter size={14} className="text-[#ea580c]" />
            <span>Filter Complaints by NCR Jurisdiction & Parameters</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
            {/* Search Input */}
            <div>
              <label className="label" htmlFor="q">Search Keyword</label>
              <input
                id="q"
                className="input text-xs"
                placeholder="Citizen, road, ID…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* City / NCR Region Filter */}
            <div>
              <label className="label" htmlFor="city">City / Region</label>
              <select
                id="city"
                className="input text-xs"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <option value="">All Regions ({cities.length})</option>
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Authority Filter */}
            <div>
              <label className="label" htmlFor="auth">Road Authority</label>
              <select
                id="auth"
                className="input text-xs"
                value={authorityFilter}
                onChange={(e) => setAuthorityFilter(e.target.value)}
              >
                <option value="">All Authorities ({AUTHORITIES.length})</option>
                {AUTHORITIES.map((auth) => (
                  <option key={auth} value={auth}>{auth}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="label" htmlFor="status">Complaint Status</label>
              <select
                id="status"
                className="input text-xs"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {['Submitted', 'Verified', 'Assigned to Repair Team', 'Repair In Progress', 'Awaiting Verification', 'Resolved'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Severity Filter */}
            <div>
              <label className="label" htmlFor="sev">AI Severity</label>
              <select
                id="sev"
                className="input text-xs"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="">All Severities</option>
                {SEVERITIES.filter((s) => s !== 'unassessed').map((s) => (
                  <option key={s} value={s} className="capitalize">{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tab 1: Complaint Records List */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="card-pad text-center py-12 text-sm text-slate-500">
                No complaints match the selected filter combination.
              </div>
            ) : (
              <div className="card overflow-x-auto shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th className="th">Ticket / Citizen</th>
                      <th className="th">Location & Road</th>
                      <th className="th">Authority</th>
                      <th className="th">AI Severity</th>
                      <th className="th">Priority</th>
                      <th className="th">Status</th>
                      <th className="th">Filed Date</th>
                      <th className="th text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                      <tr
                        key={item.ticketId}
                        className="hover:bg-slate-50 transition cursor-pointer"
                        onClick={() => setSelectedTicket(item)}
                      >
                        <td className="td">
                          <span className="font-bold font-mono text-[#0b2545] block">{item.ticketId}</span>
                          <span className="text-xs text-slate-600 block">{item.citizenName}</span>
                        </td>
                        <td className="td max-w-xs">
                          <span className="font-semibold text-slate-800 text-xs block">{item.roadName}</span>
                          <span className="text-xs text-slate-500">{item.city}, {item.state}</span>
                          {item.ward && <span className="block text-[11px] text-slate-400">Ward: {item.ward}</span>}
                        </td>
                        <td className="td">
                          <AuthorityBadge authority={item.roadAuthority} />
                        </td>
                        <td className="td">
                          <SeverityBadge severity={item.severity} estimate />
                          <span className="block text-[10px] text-slate-500 mt-0.5">
                            {item.totalPotholes} hole{item.totalPotholes === 1 ? '' : 's'} · {Math.round(item.confidence * 100)}%
                          </span>
                        </td>
                        <td className="td">
                          <PriorityBadge priority={item.priority} />
                        </td>
                        <td className="td">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="td text-xs text-slate-500 whitespace-nowrap">
                          {fmtDate(item.createdAt)}
                        </td>
                        <td className="td text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicket(item);
                            }}
                            className="btn-outline text-xs py-1 px-2.5 inline-flex items-center gap-1"
                          >
                            <Eye size={13} />
                            <span>Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Map Visualization */}
        {activeTab === 'map' && (
          <div className="card-pad space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#0b2545]">
                  Delhi NCR Road Damage Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Showing {filtered.length} reported road defects across Delhi, Gurugram, Noida, Ghaziabad, Faridabad &amp; Sonipat. Click any marker to view defect specifics.
                </p>
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-3">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#15803d]" /> Minor</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#d97706]" /> Moderate</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#ea580c]" /> Severe</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#dc2626]" /> Critical</span>
              </div>
            </div>

            <ComplaintsMap
              markers={filtered.map((c) => ({
                ticketId: c.ticketId,
                lat: c.location.lat,
                lng: c.location.lng,
                severity: c.severity,
                status: c.status,
                wardNumber: c.wardNumber
              }))}
              height={520}
              link={(m) => `/track?id=${m.ticketId}`}
            />
          </div>
        )}

        {/* Drawer for Details */}
        {selectedTicket && (
          <Drawer
            c={{
              ...selectedTicket,
              location: { coordinates: [selectedTicket.location.lng, selectedTicket.location.lat] },
              address: {
                line: selectedTicket.roadName,
                locality: selectedTicket.city,
                city: selectedTicket.city,
                district: selectedTicket.district,
                postcode: 'NCR'
              }
            }}
            onClose={() => setSelectedTicket(null)}
          >
            <div className="space-y-4">
              <div className="rounded border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800">
                <p className="font-bold text-[#0b2545]">Grievance Complainant Details</p>
                <p className="text-[11px] mt-0.5">
                  Citizen Name: <b>{selectedTicket.citizenName}</b> · Email: <b>{selectedTicket.citizenEmail}</b>
                </p>
              </div>

              {selectedTicket.suggestedAuthorityNote && (
                <div className="rounded bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-700">
                  <span className="font-bold text-[#0b2545]">Authority Classification: </span>
                  {selectedTicket.suggestedAuthorityNote}
                </div>
              )}

              <div className="flex gap-2">
                <Link
                  href={`/track?id=${selectedTicket.ticketId}`}
                  className="btn-primary text-xs flex-1 text-center"
                >
                  Open Full Tracking Timeline →
                </Link>
              </div>
            </div>
          </Drawer>
        )}
      </div>
    </PublicShell>
  );
}
