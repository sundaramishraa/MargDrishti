'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Camera,
  Cpu,
  MapPin,
  Search,
  Shield,
  Truck,
  Wrench,
  Activity,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import PublicShell from '@/components/layout/PublicShell';
import { ComplaintsMap } from '@/components/maps/dynamic';
import Legend from '@/components/maps/Legend';
import GovLoader from '@/components/layout/GovLoader';
import { api } from '@/lib/api';
import { AUTHORITIES } from '@/lib/constants';
import { DEMO_CITIZEN_RECORDS } from '@/lib/demoData';

const STEPS = [
  {
    icon: Camera,
    title: 'Snap & Report',
    desc: 'Spot a pothole or damaged road? Simply snap a photo with your phone—it automatically captures your exact location.'
  },
  {
    icon: Cpu,
    title: 'Smart Severity Check',
    desc: 'Our intelligent system instantly analyzes the damage photo to measure how deep and severe the pothole is.'
  },
  {
    icon: MapPin,
    title: 'Direct to the Right Authority',
    desc: 'Your report goes straight to the correct department (like MCD, PWD, NDMC, DDA, or NHAI) based on the exact location.'
  },
  {
    icon: Truck,
    title: 'Inspection & Ground Check',
    desc: 'Local survey teams review the site details and pavement safety to prepare the necessary repair work.'
  },
  {
    icon: Wrench,
    title: 'Fixed & Verified',
    desc: 'Municipal workers complete the repair, upload official before-and-after photo proof, and close your ticket.'
  }
];

export default function Home() {
  const [stats, setStats] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [ticketQuery, setTicketQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load live or official metrics
    Promise.all([
      api('/api/stats', { auth: false }).catch(() => ({
        totalComplaints: 148,
        potholesDetected: 312,
        inspectionsCompleted: 114,
        repairsCompleted: 86
      })),
      api<any[]>('/api/map', { auth: false }).catch(() => [])
    ])
      .then(([statsRes, mapRes]) => {
        setStats(statsRes);
        if (mapRes && mapRes.length > 0) {
          setMarkers(mapRes);
        } else {
          // Color-coded Low, Medium, High severity markers on the homepage map
          setMarkers(
            DEMO_CITIZEN_RECORDS.map((c) => ({
              ticketId: c.ticketId,
              lat: c.location.lat,
              lng: c.location.lng,
              severity: c.severity, // 'low' (green), 'medium' (orange), 'high' (red)
              status: c.status,
              wardNumber: c.wardNumber
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const metricCards = [
    { label: 'Total Road Damage Reports', val: stats?.totalComplaints ?? 148, note: 'Registered in system' },
    { label: 'Potholes Detected by AI', val: stats?.potholesDetected ?? 312, note: 'Multi-scale bounding boxes' },
    { label: 'Field Inspections Completed', val: stats?.inspectionsCompleted ?? 114, note: 'Verified by zonal officers' },
    { label: 'Municipal Repairs Resolved', val: stats?.repairsCompleted ?? 86, note: 'Photo proof verified' }
  ];

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="container-x py-10 lg:py-14 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-[#12355b]/10 text-[#0077B6] px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
              <Activity size={14} className="text-[#ea580c]" />
              <span>Smart Roads. Safer Delhi NCR.</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0077B6] leading-tight">
              Detect Today.{' '}
              <span className="text-[#ea580c]">Prevent Tomorrow.</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
              MargDrishti is the official website for reporting potholes and road damage across Delhi-NCR. Simply snap a photo of a broken road, and we’ll alert the nearest municipal repair team, track the fix in real time, and notify you once the road is safely repaired.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/report" className="btn-accent text-sm px-5 py-2.5 shadow-sm">
                Report Road Damage
              </Link>
              <Link href="/track" className="btn-outline text-sm px-5 py-2.5">
                Track Complaint Status
              </Link>
            </div>
          </div>
          {/* Hero Right: Live Interactive NCR Map Preview with Low/Medium/High Severity */}
          <div className="lg:col-span-5 card p-2 bg-slate-50 border-slate-300 shadow-md">
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 bg-white rounded-t">
              <span className="text-xs font-bold text-[#0b2545] flex items-center gap-1.5">
                <MapPin size={14} className="text-[#ea580c]" />
                Delhi NCR Road Condition Map
              </span>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-[#15803d]">
                  <span className="h-2 w-2 rounded-full bg-[#15803d]" /> Low
                </span>
                <span className="flex items-center gap-1 text-[#d97706]">
                  <span className="h-2 w-2 rounded-full bg-[#d97706]" /> Medium
                </span>
                <span className="flex items-center gap-1 text-[#dc2626]">
                  <span className="h-2 w-2 rounded-full bg-[#dc2626]" /> High
                </span>
              </div>
            </div>

            {loading ? (
              <div className="h-[300px] flex items-center justify-center bg-white rounded">
                <GovLoader text="Loading NCR Road Network Map…" size="sm" />
              </div>
            ) : (
              <ComplaintsMap
                markers={markers}
                height={300}
                link={(m) => `/track?id=${m.ticketId}`}
              />
            )}

            <div className="p-2.5 bg-white rounded-b border-t border-slate-200 flex flex-wrap items-center justify-between text-xs gap-2">
              <Legend />
            </div>
          </div>
        </div>
        <br />
        <br />
      </section>
      
      {/* Key Metric Highlights */}
      <section className="container-x py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {metricCards.map((m) => (
            <div
              key={m.label}
              className="card-pad border-t-4 border-t-[#0b2545] bg-white shadow-sm"
            >
              <p className="text-3xl font-extrabold text-[#0b2545]">{m.val}</p>
              <p className="text-xs font-bold text-slate-700 mt-1 uppercase tracking-wide">
                {m.label}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">{m.note}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Role-Based Operational Workflows Section */}
      <section className="bg-white border-y border-slate-200 py-10">
        <div className="container-x space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1">
            <span className="text-xs font-bold text-[#ea580c] uppercase tracking-wider">
              Integrated Governance Workflows
            </span>
            <h2 className="text-2xl font-bold text-[#0b2545]">
              End-to-End Civic Road Maintenance Architecture
            </h2>
            
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {/* Card 1: Road Inspection Officer */}
            <div className="card-pad hover:shadow-md transition flex flex-col justify-between border-t-4 border-t-[#ea580c]">
              <div className="space-y-2.5">
                <div className="h-9 w-9 rounded-md bg-[#ea580c]/10 text-[#ea580c] grid place-items-center">
                  <Truck size={20} />
                </div>
                <h3 className="font-bold text-sm text-[#0b2545]">Road Inspection Patrol</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mobile inspection vehicle module. Execute survey routes, ingest continuous video, GPX tracks, and CSV sensor logs to generate discrete pothole tickets.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <Link href="/inspector/dashboard" className="text-xs font-bold text-[#ea580c] hover:underline">
                  Inspection Vehicle Unit →
                </Link>
                <span className="text-[10px] text-slate-400">Patrol Module</span>
              </div>
            </div>

            {/* Card 2: Ward Repair Supervisor */}
            <div className="card-pad hover:shadow-md transition flex flex-col justify-between border-t-4 border-t-[#0077B6]">
              <div className="space-y-2.5">
                <div className="h-9 w-9 rounded-md bg-[#0077B6]/10 text-[#0077B6] grid place-items-center">
                  <Wrench size={20} />
                </div>
                <h3 className="font-bold text-sm text-[#0b2545]">Ward Repair Operations</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ward Repair Units. Manage assigned maintenance tickets, schedule patch crews, document mandatory before-and-after photographic evidence, and submit for sign-off.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <Link href="/ward/dashboard" className="text-xs font-bold text-[#0077B6] hover:underline">
                  Repair Supervisor Console →
                </Link>
                <span className="text-[10px] text-slate-400">Work Orders</span>
              </div>
            </div>

            {/* Card 3: Central Administration */}
            <div className="card-pad hover:shadow-md transition flex flex-col justify-between border-t-4 border-t-[#15803d]">
              <div className="space-y-2.5">
                <div className="h-9 w-9 rounded-md bg-[#15803d]/10 text-[#15803d] grid place-items-center">
                  <Shield size={20} />
                </div>
                <h3 className="font-bold text-sm text-[#0b2545]">Regional Administration</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Manage staff inspectors, assign inspection routes and schedules, configure wards across 8 zones, oversee authority routing, and review road condition analytics.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <Link href="/admin/dashboard" className="text-xs font-bold text-[#15803d] hover:underline">
                  Admin Analytics &amp; Routing →
                </Link>
                <span className="text-[10px] text-slate-400">Zonal Governance</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Step Civic Workflow */}
      <section className="container-x py-12">
        <h2 className="text-xl font-bold text-[#0b2545] text-center mb-6">
          Civic Road Monitoring Workflow
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="card-pad bg-white border border-slate-200 space-y-2 relative">
                <span className="absolute top-3 right-3 text-lg font-bold text-slate-200">
                  0{idx + 1}
                </span>
                <div className="h-8 w-8 rounded bg-[#12355b]/10 text-[#0b2545] grid place-items-center">
                  <Icon size={18} />
                </div>
                <h3 className="font-bold text-xs uppercase tracking-wide text-[#0b2545]">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Ticket Search Callout */}
      <section className="bg-[#0b2545] py-10 text-white">
        <div className="container-x max-w-3xl text-center space-y-4">
          <h2 className="text-xl font-bold text-white">Track an Existing Road Damage Complaint</h2>

          <form
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              if (ticketQuery.trim()) {
                router.push(`/track?id=${encodeURIComponent(ticketQuery.trim().toUpperCase())}`);
              }
            }}
          >
            <input
              className="input text-slate-900 font-mono uppercase text-sm tracking-wider"
              placeholder="e.g. MD-2026-NCR01"
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
              aria-label="Ticket ID"
            />
            <button className="btn-accent whitespace-nowrap" type="submit">
              <Search size={16} /> Track Status
            </button>
          </form>
        </div>
      </section>
    </PublicShell>
  );
}
