'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  Clock,
  AlertCircle,
  Camera,
  UploadCloud,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  MapPin,
  X,
  Play,
  CheckCheck,
  AlertTriangle
} from 'lucide-react';
import Shell from '@/components/dashboard/Shell';
import { Drawer, Empty, Msg, Stat, overdue } from '@/components/dashboard/Bits';
import { SeverityBadge, StatusBadge, AuthorityBadge, PriorityBadge } from '@/components/Badges';
import { ComplaintsMap } from '@/components/maps/dynamic';
import LiveTracker from '@/components/dashboard/LiveTracker';
import { api, media } from '@/lib/api';
import { fmtDate, PRIORITIES, AUTHORITIES } from '@/lib/constants';
import { DEMO_CITIZEN_RECORDS, REPAIR_SUPERVISOR_CONFIG } from '@/lib/demoData';

// Initial repair supervisor work queue
const INITIAL_WARD_TICKETS = [
  {
    ticketId: 'MD-2026-NCR08',
    roadName: 'Sector 14 Inner Ring Road near Bhagwan Mahavir Hospital',
    city: 'North-West Delhi',
    wardNumber: 54,
    ward: 'Rohini-D',
    roadAuthority: 'MCD',
    severity: 'severe',
    priority: 'high',
    description: 'Cluster of 5 potholes on residential collector road. Risk to emergency vehicles and school buses.',
    totalPotholes: 5,
    assignedTeam: 'Ward 01 Repair Unit / Rohini Fast-Response',
    assignmentDate: '2026-11-21',
    expectedCompletion: '2026-11-25',
    status: 'Repair Scheduled',
    lat: 28.7154,
    lng: 77.1322,
    detectionImageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
    beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
    duringPhotos: [],
    afterPhotos: [] as string[],
    repairNotes: 'Cold-mix asphalt patch truck and compaction roller allocated.'
  },
  {
    ticketId: 'MD-2026-NCR01',
    roadName: 'Ring Road near Moolchand Underpass',
    city: 'South Delhi',
    wardNumber: 142,
    ward: 'Lajpat Nagar',
    roadAuthority: 'PWD Delhi',
    severity: 'severe',
    priority: 'high',
    description: 'Multiple deep asphalt fractures on inner lane causing heavy vehicle swerving.',
    totalPotholes: 3,
    assignedTeam: 'PWD South Division Unit 3',
    assignmentDate: '2026-11-20',
    expectedCompletion: '2026-11-24',
    status: 'Repair In Progress',
    lat: 28.5684,
    lng: 77.2345,
    detectionImageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
    beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
    duringPhotos: ['https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80'],
    afterPhotos: [] as string[],
    repairNotes: 'Night milling completed. Laying 40mm dense bituminous macadam.'
  },
  {
    ticketId: 'MD-2026-NCR05',
    roadName: 'Delhi-Mathura Highway (NH-19), Old Faridabad',
    city: 'Faridabad',
    wardNumber: 1,
    ward: 'Faridabad NIT',
    roadAuthority: 'NHAI',
    severity: 'critical',
    priority: 'urgent',
    description: 'Heavy commercial vehicle impact crater near expansion joint.',
    totalPotholes: 3,
    assignedTeam: 'Ward 01 Repair Unit / Highway Support',
    assignmentDate: '2026-11-18',
    expectedCompletion: '2026-11-23',
    status: 'Awaiting Verification',
    lat: 28.4089,
    lng: 77.3178,
    detectionImageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80',
    beforePhotos: ['https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80'],
    duringPhotos: ['https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80'],
    afterPhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
    repairNotes: 'Patch sealed and level tested with 3m straight edge. Ready for engineer approval.'
  },
  {
    ticketId: 'MD-2026-NCR06',
    roadName: 'Sector 10 Metro Road, Dwarka',
    city: 'South-West Delhi',
    wardNumber: 127,
    ward: 'Dwarka-B',
    roadAuthority: 'DDA',
    severity: 'severe',
    priority: 'high',
    description: 'Concrete joint displacement and surface spalling near metro station entrance.',
    totalPotholes: 2,
    assignedTeam: 'DDA Civil Maintenance Division 2',
    assignmentDate: '2026-11-15',
    expectedCompletion: '2026-11-20',
    status: 'Resolved',
    lat: 28.5815,
    lng: 77.0592,
    detectionImageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
    beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
    duringPhotos: ['https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80'],
    afterPhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
    repairNotes: 'Verified and signed off by Executive Engineer.'
  }
];

export default function WardRepairSupervisorDashboard() {
  const [tab, setTab] = useState<'assigned' | 'workflow' | 'photos' | 'map'>('assigned');
  const [tickets, setTickets] = useState(INITIAL_WARD_TICKETS);
  const [sel, setSel] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});

  // Configurable Repair Unit & Ward Number
  const [unitName, setUnitName] = useState(REPAIR_SUPERVISOR_CONFIG.unitName);
  const [assignedWard, setAssignedWard] = useState('Ward 01 (Rohini Zone)');
  const [activeCrew, setActiveCrew] = useState('Crew Alpha — Fast Response Paving');

  // Active Workflow Interactive State for selected ticket
  const [workflowTicket, setWorkflowTicket] = useState<any>(INITIAL_WARD_TICKETS[0]);
  const [repairNotesInput, setRepairNotesInput] = useState('');
  const [publicUpdateInput, setPublicUpdateInput] = useState('');
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [duringFile, setDuringFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [resolutionProofUrl, setResolutionProofUrl] = useState<string | null>(
    INITIAL_WARD_TICKETS[0].afterPhotos?.[0] || null
  );
  const [isVerifying, setIsVerifying] = useState(false);

  // Sync when selecting a ticket
  const handleSelectTicket = (t: any) => {
    setSel(t);
    setWorkflowTicket(t);
    setRepairNotesInput(t.repairNotes || '');
    setResolutionProofUrl(t.afterPhotos?.[0] || null);
  };

  // Status transition handlers
  const updateTicketStatus = (targetId: string, nextStatus: string, extraData?: Record<string, any>) => {
    setTickets((prev) =>
      prev.map((t) => (t.ticketId === targetId ? { ...t, status: nextStatus, ...extraData } : t))
    );
    if (workflowTicket?.ticketId === targetId) {
      setWorkflowTicket((prev: any) => ({ ...prev, status: nextStatus, ...extraData }));
    }
  };

  const handleStartRepair = () => {
    updateTicketStatus(workflowTicket.ticketId, 'Repair In Progress');
    setMsg({ ok: `Status for ${workflowTicket.ticketId} updated to "Repair In Progress". Crew dispatched.` });
  };

  const handleResolutionPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAfterFile(file);
      const url = URL.createObjectURL(file);
      setResolutionProofUrl(url);
      updateTicketStatus(workflowTicket.ticketId, workflowTicket.status, {
        afterPhotos: [url]
      });
      setMsg({ ok: 'Repaired road resolution photograph uploaded as mandatory proof.' });
    }
  };

  const handleSubmitVerification = () => {
    if (!resolutionProofUrl) {
      setMsg({ err: 'Mandatory resolution image proof must be uploaded before submitting for verification.' });
      return;
    }
    setIsVerifying(true);
    setTimeout(() => {
      updateTicketStatus(workflowTicket.ticketId, 'Awaiting Verification', {
        afterPhotos: [resolutionProofUrl]
      });
      setIsVerifying(false);
      setMsg({
        ok: `Repair completion submitted for ticket ${workflowTicket.ticketId}. Awaiting verification officer sign-off.`
      });
    }, 800);
  };

  const handleApproveResolved = () => {
    if (!resolutionProofUrl) {
      setMsg({ err: 'Mandatory resolution image proof of repaired road is required before marking as resolved.' });
      return;
    }
    updateTicketStatus(workflowTicket.ticketId, 'Resolved', {
      afterPhotos: [resolutionProofUrl]
    });
    setMsg({
      ok: `Ticket ${workflowTicket.ticketId} marked as RESOLVED and quality verified with photographic evidence.`
    });
  };

  // Filtered tickets
  const filtered = filterStatus
    ? tickets.filter((t) => t.status === filterStatus)
    : tickets;

  // Counts
  const total = tickets.length;
  const pending = tickets.filter((t) => ['Repair Scheduled', 'Assigned'].includes(t.status)).length;
  const inProgress = tickets.filter((t) => t.status === 'Repair In Progress').length;
  const awaiting = tickets.filter((t) => t.status === 'Awaiting Verification').length;
  const resolved = tickets.filter((t) => t.status === 'Resolved').length;
  const urgent = tickets.filter((t) => t.priority === 'urgent' && t.status !== 'Resolved').length;

  const currentBefore =
    workflowTicket.beforePhotos?.[0] ||
    workflowTicket.detectionImageUrl ||
    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80';

  return (
    <Shell
      role="WardOfficer"
      nav={[
        ['assigned', `Assigned Tickets (${tickets.length})`],
        ['workflow', 'Repair Workflow Console'],
        ['photos', 'Overview And Analytics'],
        ['map', 'Ward Repair Map']
      ]}
      active={tab}
      onNav={(k: any) => setTab(k)}
    >
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#0b2545]">
          Ward Civil Repair &amp; Maintenance Console
        </h1>
        <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded border border-slate-200 font-semibold">
          Division: Rohini &amp; North-West Municipal Unit
        </span>
      </div>

      <Msg {...msg} />

      {/* Repair Unit Info Banner */}
      <div className="card-pad bg-white border-l-4 border-l-[#12355b] mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Wrench size={18} className="text-[#ea580c]" />
              <input
                className="input font-bold text-base text-[#0b2545] py-0.5 px-2 w-56 uppercase border-slate-300"
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                title="Repair Unit Designation"
              />
            </div>
            <p className="text-xs text-slate-500">
              Supervisor: <b>{REPAIR_SUPERVISOR_CONFIG.supervisorName}</b> · Division:{' '}
              <b>{REPAIR_SUPERVISOR_CONFIG.zone}</b>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
              <span className="text-slate-400 block text-[10px]">Assigned Ward</span>
              <input
                className="font-semibold text-slate-800 bg-transparent text-xs outline-none"
                value={assignedWard}
                onChange={(e) => setAssignedWard(e.target.value)}
              />
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
              <span className="text-slate-400 block text-[10px]">Active Maintenance Crew</span>
              <input
                className="font-semibold text-slate-800 bg-transparent text-xs outline-none"
                value={activeCrew}
                onChange={(e) => setActiveCrew(e.target.value)}
              />
            </div>
            <div className="bg-green-50 border border-green-200 text-green-900 rounded px-2.5 py-1 text-center">
              <span className="text-[10px] block font-semibold">On-Time Score</span>
              <span className="font-bold">94.2%</span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: MY ASSIGNED TICKETS */}
      {tab === 'assigned' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0b2545]">My Assigned Repair Tickets</h2>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="filterStatus" className="text-xs font-semibold text-slate-600">Filter Status:</label>
              <select
                id="filterStatus"
                className="input text-xs py-1 px-2 w-44"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses ({tickets.length})</option>
                <option value="Repair Scheduled">Repair Scheduled</option>
                <option value="Repair In Progress">Repair In Progress</option>
                <option value="Awaiting Verification">Awaiting Verification</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="card overflow-x-auto shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th className="th">Ticket / Assigned</th>
                  <th className="th">Location &amp; Road Name</th>
                  <th className="th">Authority</th>
                  <th className="th">Severity</th>
                  <th className="th">Priority</th>
                  <th className="th">Status</th>
                  <th className="th">Target Date</th>
                  <th className="th text-right">Workflow Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr
                    key={t.ticketId}
                    className="hover:bg-slate-50 transition cursor-pointer"
                    onClick={() => handleSelectTicket(t)}
                  >
                    <td className="td font-mono">
                      <span className="font-bold text-[#0b2545] block">{t.ticketId}</span>
                      <span className="text-[10px] text-slate-500 font-sans block">{t.assignedTeam}</span>
                    </td>
                    <td className="td max-w-xs">
                      <span className="font-semibold text-slate-800 block truncate">{t.roadName}</span>
                      <span className="text-[11px] text-slate-500">
                        {t.ward ? `Ward ${t.wardNumber} - ${t.ward}` : t.city}
                      </span>
                    </td>
                    <td className="td">
                      <AuthorityBadge authority={t.roadAuthority} />
                    </td>
                    <td className="td">
                      <SeverityBadge severity={t.severity} />
                    </td>
                    <td className="td">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="td">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="td whitespace-nowrap text-slate-600">
                      {fmtDate(t.expectedCompletion)}
                    </td>
                    <td className="td text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTicket(t);
                          setTab('workflow');
                        }}
                        className="btn-primary text-[11px] py-1 px-2.5 inline-flex items-center gap-1"
                      >
                        <Wrench size={12} />
                        <span>Manage Repair</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REPAIR WORKFLOW CONSOLE */}
      {tab === 'workflow' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0b2545]">
                Repair Execution Console: {workflowTicket.ticketId}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={workflowTicket.status} />
              <AuthorityBadge authority={workflowTicket.roadAuthority} />
            </div>
          </div>

          {/* Attractive Switch Target Ticket Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[#0b2545] flex items-center gap-1.5">
              <Layers size={14} className="text-[#ea580c]" />
              Switch Target Ticket:
            </span>
            <div className="flex flex-wrap gap-2 pt-1">
              {tickets.map((t) => {
                const isSelected = workflowTicket.ticketId === t.ticketId;
                return (
                  <button
                    key={t.ticketId}
                    type="button"
                    onClick={() => handleSelectTicket(t)}
                    className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
                      isSelected
                        ? 'bg-[#0b2545] text-white border-2 border-[#0b2545] ring-2 ring-blue-900/20 scale-105'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <span>{t.ticketId}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-sans uppercase font-semibold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {t.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
              
          {/* Workflow Stepper Bar */}
          <div className="card-pad bg-white space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Statutory Repair Workflow Progress
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {[
                { step: 1, label: 'Submitted & Inspected', done: true },
                { step: 2, label: 'Work Assigned', done: true },
                {
                  step: 3,
                  label: 'Repair In Progress',
                  active: workflowTicket.status === 'Repair In Progress',
                  done: ['Repair In Progress', 'Awaiting Verification', 'Resolved'].includes(workflowTicket.status)
                },
                {
                  step: 4,
                  label: 'Awaiting Verification',
                  active: workflowTicket.status === 'Awaiting Verification',
                  done: ['Awaiting Verification', 'Resolved'].includes(workflowTicket.status)
                },
                {
                  step: 5,
                  label: 'Resolved & Signed Off',
                  done: workflowTicket.status === 'Resolved'
                }
              ].map((s) => (
                <div
                  key={s.step}
                  className={`p-2.5 rounded border text-center ${
                    s.done
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                      : s.active
                      ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold ring-2 ring-amber-300'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <span className="block text-[10px] uppercase">Stage 0{s.step}</span>
                  <span className="text-xs mt-0.5 block">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* BEFORE & AFTER PHOTOGRAPHIC COMPARISON SECTION */}
          <div className="card-pad bg-white space-y-3 border-2 border-slate-200">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-xs uppercase text-[#0b2545] tracking-wide flex items-center gap-1.5">
                <Camera size={15} className="text-[#ea580c]" />
                Before &amp; After Road Verification Photos (Ticket {workflowTicket.ticketId})
              </h3>
              <span className="text-[10px] text-slate-500">
                Resolution proof image is mandatory before marking resolved
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  1. Before-Repair Road Condition (Damaged Surface):
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentBefore}
                  alt="Before repair"
                  className="h-44 w-full rounded border border-slate-300 object-cover"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  2. After-Repair Road Proof (Repaired Bitumen) * :
                </span>
                {resolutionProofUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolutionProofUrl}
                    alt="After repair proof"
                    className="h-44 w-full rounded border-2 border-emerald-500 object-cover"
                  />
                ) : (
                  <div className="h-44 w-full rounded border-2 border-dashed border-amber-400 bg-amber-50 flex flex-col items-center justify-center p-3 text-center text-xs text-amber-900">
                    <AlertTriangle size={24} className="text-amber-600 mb-1.5" />
                    <span className="font-semibold">No Resolution Photo Attached Yet</span>
                    <span className="text-[11px] text-amber-700 mt-1">
                      Upload proof of repaired road below before marking as resolved.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Upload Resolution Image Input */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <label className="font-semibold text-slate-700">Upload Repaired Road Proof Image * :</label>
                <input
                  type="file"
                  accept="image/*"
                  className="text-xs"
                  onChange={handleResolutionPhotoUpload}
                />
              </div>
              {resolutionProofUrl && (
                <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                  ✓ Proof Image Uploaded &amp; Attached
                </span>
              )}
            </div>
          </div>

          {/* Active Work Order Action Cards */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-pad space-y-3">
              <h3 className="font-bold text-sm text-[#0b2545] uppercase tracking-wide">
                Target Road Damage Profile
              </h3>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-400 uppercase font-semibold">Location</dt>
                  <dd className="font-bold text-slate-800">{workflowTicket.roadName}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase font-semibold">Jurisdiction</dt>
                  <dd className="font-bold text-slate-800">{workflowTicket.roadAuthority}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase font-semibold">Potholes Count</dt>
                  <dd className="font-bold text-slate-800">{workflowTicket.totalPotholes} verified</dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase font-semibold">Severity &amp; Priority</dt>
                  <dd className="space-x-1">
                    <SeverityBadge severity={workflowTicket.severity} />
                    <PriorityBadge priority={workflowTicket.priority} />
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-400 uppercase font-semibold">Description</dt>
                  <dd className="text-slate-700 italic mt-0.5">{workflowTicket.description}</dd>
                </div>
              </dl>
            </div>

            {/* Right Column: Supervisor Action Panel */}
            <div className="card-pad space-y-4 bg-white">
              <h3 className="font-bold text-sm text-[#0b2545] uppercase tracking-wide">
                Supervisor Work Order Actions
              </h3>

              {workflowTicket.status === 'Repair Scheduled' && (
                <div className="rounded bg-amber-50 border border-amber-300 p-3 text-xs text-amber-900 space-y-2">
                  <p className="font-bold">Work Order Scheduled: Not Yet Initiated</p>
                  <p>
                    Deploy team <b>{workflowTicket.assignedTeam}</b> to site and begin surface scarification and milling.
                  </p>
                  <button
                    type="button"
                    className="btn-accent text-xs w-full py-2 flex items-center justify-center gap-1.5"
                    onClick={handleStartRepair}
                  >
                    <Play size={14} /> Start Repair Work (Mark In Progress)
                  </button>
                </div>
              )}

              {workflowTicket.status === 'Repair In Progress' && (
                <div className="space-y-3">
                  <div className="rounded bg-sky-50 border border-sky-300 p-2.5 text-xs text-sky-900">
                    <p className="font-bold">Repair Active on Site</p>
                    <p className="text-[11px] mt-0.5">
                      Log materials used, attach compaction photos, and submit for verification when wearing course is completed.
                    </p>
                  </div>

                  <div>
                    <label className="label">Civil Maintenance Notes (Materials, Mix, Crew)</label>
                    <textarea
                      rows={2}
                      className="input text-xs"
                      placeholder="e.g. Applied 50mm Bituminous Concrete (Grade II) with tack coat. Compacted with 8-ton vibratory roller."
                      value={repairNotesInput}
                      onChange={(e) => setRepairNotesInput(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="label">Public Notice for Citizens</label>
                    <input
                      className="input text-xs"
                      placeholder="e.g. Resurfacing completed. Road re-opened for regular vehicular transit."
                      value={publicUpdateInput}
                      onChange={(e) => setPublicUpdateInput(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      className="btn-accent text-xs flex-1"
                      disabled={isVerifying || !resolutionProofUrl}
                      onClick={handleSubmitVerification}
                    >
                      {isVerifying ? 'Validating Evidence…' : 'Submit Repair for Verification →'}
                    </button>
                  </div>
                </div>
              )}

              {workflowTicket.status === 'Awaiting Verification' && (
                <div className="rounded bg-purple-50 border border-purple-300 p-3 text-xs text-purple-900 space-y-2">
                  <p className="font-bold">Awaiting Engineering Verification &amp; Quality Sign-off</p>
                  <p>
                    Physical repairs finished. Uploaded before and after photo evidence is ready for verification review.
                  </p>
                  <button
                    type="button"
                    className={`text-xs w-full py-2 rounded font-bold flex items-center justify-center gap-1.5 ${
                      resolutionProofUrl
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    disabled={!resolutionProofUrl}
                    onClick={handleApproveResolved}
                  >
                    <CheckCheck size={15} />
                    {resolutionProofUrl
                      ? 'Approve & Mark Resolved'
                      : 'Resolution Photo Proof Required to Resolve'}
                  </button>
                </div>
              )}

              {workflowTicket.status === 'Resolved' && (
                <div className="rounded bg-green-50 border border-green-300 p-3 text-xs text-green-900 space-y-1">
                  <p className="font-bold">✓ Repair Resolved &amp; Verified</p>
                  <p>This complaint has passed quality inspection and citizen notification is sent.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Analytics */}
      {tab === 'photos' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0b2545]">Overview &amp; Analytics Dashboard</h2>
            </div>
          </div>

          {/* Analytics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bar Chart: Tickets by Status */}
            <div className="card-pad bg-white space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-1.5">
                <Layers size={15} className="text-[#ea580c]" />
                Work Orders by Status Distribution
              </h3>
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Repair Scheduled', count: pending, color: 'bg-[#ea580c]' },
                  { label: 'Repair In Progress', count: inProgress, color: 'bg-amber-500' },
                  { label: 'Awaiting Verification', count: awaiting, color: 'bg-purple-600' },
                  { label: 'Resolved & Closed', count: resolved, color: 'bg-emerald-600' }
                ].map((item, idx) => {
                  const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{item.label}</span>
                        <span className="font-mono">{item.count} tickets ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(percentage, 4)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bar Chart: Severity & Priority Breakdown */}
            <div className="card-pad bg-white space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-1.5">
                <AlertCircle size={15} className="text-[#dc2626]" />
                Damage Severity &amp; Priority Breakdown
              </h3>
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Critical / Urgent Priority', count: urgent, color: 'bg-red-600' },
                  { label: 'Severe Pothole Clusters', count: tickets.filter((t) => t.severity === 'severe').length, color: 'bg-amber-600' },
                  { label: 'Moderate Damage', count: tickets.filter((t) => t.severity === 'moderate').length, color: 'bg-sky-600' },
                  { label: 'Minor Surface Wear', count: tickets.filter((t) => t.severity === 'minor').length, color: 'bg-slate-500' }
                ].map((item, idx) => {
                  const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{item.label}</span>
                        <span className="font-mono">{item.count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(percentage, 4)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Additional Analytics Card: Road Authority Distribution */}
            <div className="card-pad bg-white space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-1.5">
                <Wrench size={15} className="text-[#12355b]" />
                Jurisdictional Authority Distribution
              </h3>
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Municipal Corporation of Delhi (MCD)', count: tickets.filter((t) => t.roadAuthority === 'MCD').length, color: 'bg-[#0b2545]' },
                  { label: 'Public Works Department (PWD Delhi)', count: tickets.filter((t) => t.roadAuthority === 'PWD Delhi').length, color: 'bg-blue-600' },
                  { label: 'National Highways Authority (NHAI)', count: tickets.filter((t) => t.roadAuthority === 'NHAI').length, color: 'bg-indigo-600' },
                  { label: 'Delhi Development Authority (DDA)', count: tickets.filter((t) => t.roadAuthority === 'DDA').length, color: 'bg-teal-600' }
                ].map((item, idx) => {
                  const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{item.label}</span>
                        <span className="font-mono">{item.count} tickets</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(percentage, 4)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Performance Summary Card */}
            <div className="card-pad bg-white space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                Operational Efficiency &amp; SLA Compliance
              </h3>
              <div className="grid grid-cols-2 gap-3 pt-2 text-center">
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">Average Repair Turnaround</span>
                  <span className="text-lg font-bold text-[#0b2545]">3.4 Days</span>
                  <span className="text-[10px] text-emerald-600 block mt-0.5">↓ 12% faster than target</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">SLA Compliance Rate</span>
                  <span className="text-lg font-bold text-emerald-700">96.8%</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Target: &gt;90%</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">Quality Sign-Off Approval</span>
                  <span className="text-lg font-bold text-indigo-700">100%</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Mandatory photo proof verified</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 restructured p-3">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">Citizen Satisfaction Index</span>
                  <span className="text-lg font-bold text-[#ea580c]">4.8 / 5.0</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Based on post-repair feedback</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WARD REPAIR MAP */}
      {tab === 'map' && (
        <div className="card-pad space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#0b2545]">
            Ward Maintenance Work Orders Geo-Location
          </h2>
          <ComplaintsMap
            markers={tickets.map((t) => ({
              ticketId: t.ticketId,
              lat: t.lat,
              lng: t.lng,
              severity: t.severity,
              status: t.status,
              wardNumber: t.wardNumber
            }))}
            height={500}
          />
        </div>
      )}
    </Shell>
  );
}