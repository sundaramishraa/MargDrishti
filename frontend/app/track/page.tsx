'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Download, Search, AlertCircle, Clock, MapPin, Camera } from 'lucide-react';
import PublicShell from '@/components/layout/PublicShell';
import Timeline from '@/components/Timeline';
import { SeverityBadge, StatusBadge, AuthorityBadge, PriorityBadge } from '@/components/Badges';
import { ComplaintsMap } from '@/components/maps/dynamic';
import GovLoader from '@/components/layout/GovLoader';
import { api, media, API } from '@/lib/api';
import { DISCLAIMER, AUTHORITY_DISCLAIMER, fmt, fmtDate } from '@/lib/constants';
import { DEMO_CITIZEN_RECORDS } from '@/lib/demoData';

function Photos({ title, urls }: { title: string; urls: string[] }) {
  if (!urls?.length) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
        <Camera size={13} className="text-[#ea580c]" />
        {title} ({urls.length})
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {urls.map((u, i) => (
          <a
            key={i}
            href={media(u)}
            target="_blank"
            rel="noreferrer"
            className="group relative block overflow-hidden rounded border border-slate-200 bg-slate-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={media(u)}
              alt={`${title} photograph ${i + 1}`}
              className="h-28 w-full object-cover transition duration-150 group-hover:scale-105"
            />
            <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
              View
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

function Tracker() {
  const sp = useSearchParams();
  const router = useRouter();
  const initial = sp.get('id') || '';
  const [id, setId] = useState(initial);
  const [c, setC] = useState<any>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function load(t: string) {
    const cleanId = t.trim().toUpperCase();
    if (!cleanId) return;
    setLoading(true);
    setErr('');
    setC(null);

    // First try live backend API
    try {
      const liveData = await api(`/api/complaints/track/${encodeURIComponent(cleanId)}`, { auth: false });
      setC(liveData);
    } catch {
      // Find in official citizen records
      const recordMatch = DEMO_CITIZEN_RECORDS.find(
        (r) => r.ticketId.toUpperCase() === cleanId
      );
      if (recordMatch) {
        setC({
          ticketId: recordMatch.ticketId,
          createdAt: recordMatch.createdAt,
          status: recordMatch.status,
          location: { lat: recordMatch.location.lat, lng: recordMatch.location.lng },
          address: {
            line: recordMatch.roadName,
            locality: recordMatch.city,
            city: recordMatch.city,
            district: recordMatch.district,
            state: recordMatch.state,
            postcode: 'NCR'
          },
          ward: recordMatch.ward,
          wardNumber: recordMatch.wardNumber,
          zone: recordMatch.zone,
          roadAuthority: recordMatch.roadAuthority,
          suggestedAuthorityNote: recordMatch.suggestedAuthorityNote,
          totalPotholes: recordMatch.totalPotholes,
          severity: recordMatch.severity,
          severityIsAiEstimate: !recordMatch.inspection?.verifiedSeverity,
          priority: recordMatch.priority,
          priorityScore: recordMatch.priorityScore,
          inspectionStatus: recordMatch.inspection ? 'Completed' : 'Pending',
          repairStatus: recordMatch.repair ? recordMatch.repair.notes ? 'In Progress' : 'Scheduled' : 'Not Started',
          expectedRepairDate: recordMatch.repair?.expectedCompletion,
          timeline: recordMatch.timeline || [],
          media: recordMatch.media,
          inspectionPhotos: recordMatch.inspection?.photos || [],
          beforePhotos: recordMatch.repair?.beforePhotos || [],
          afterPhotos: recordMatch.repair?.afterPhotos || [],
          latestRemark: recordMatch.repair?.publicNote || recordMatch.inspection?.notes,
          description: recordMatch.description
        });
      } else {
        setErr(`No grievance record found matching "${cleanId}". Please verify your Ticket ID.`);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initial) load(initial);
  }, [initial]); // eslint-disable-line

  return (
    <div className="container-x max-w-4xl py-8">
      {/* Official Breadcrumb */}
      <nav className="mb-4 text-xs text-slate-500 flex items-center gap-1.5" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#0b2545]">Home</Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">Track Grievance</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0b2545]">Track Road Damage Complaint</h1>
      </div>

      {/* Ticket Search Bar */}
      <div className="card-pad bg-white border border-slate-200">
        <form
          className="flex flex-col sm:flex-row gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = id.trim().toUpperCase();
            if (t) router.push(`/track?id=${encodeURIComponent(t)}`);
          }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={17} />
            <input
              id="t"
              className="input pl-9 font-mono uppercase tracking-wider text-sm font-semibold"
              placeholder="e.g. MD-2026-NCR01"
              value={id}
              onChange={(e) => setId(e.target.value)}
              aria-label="Ticket ID"
            />
          </div>
          <button className="btn-primary whitespace-nowrap" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Track Status'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="card-pad mt-6 text-center py-12">
          <GovLoader text="Retrieving Road Grievance Status & Records…" />
        </div>
      )}

      {err && (
        <div role="alert" className="mt-6 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
          <div>
            <p className="font-bold">Record Not Found</p>
            <p className="mt-0.5 text-xs">{err}</p>
          </div>
        </div>
      )}

      {c && (
        <div className="mt-6 space-y-6">
          {/* Ticket Header Card */}
          <div className="card-pad border-t-4 border-t-[#0b2545]">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ticket Identifier</span>
                <p className="text-2xl font-bold font-mono tracking-wider text-[#0b2545]">{c.ticketId}</p>
                <p className="text-xs text-slate-500 mt-0.5">Filed on {fmt(c.createdAt)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={c.status} />
                <SeverityBadge severity={c.severity} estimate={c.severityIsAiEstimate} />
                <AuthorityBadge authority={c.roadAuthority} />
              </div>
            </div>

            {/* Structured Specifications Grid */}
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-slate-400 font-semibold uppercase">Road / Location</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {[c.address?.line, c.address?.locality, c.address?.city].filter(Boolean).join(', ') || `${c.location.lat}, ${c.location.lng}`}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400 font-semibold uppercase">Ward / Municipal Zone</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {c.wardNumber ? `Ward ${c.wardNumber} - ${c.ward}` : c.ward || 'Pending Ward Mapping'}
                  {c.zone && <span className="block text-[11px] text-slate-500">({c.zone})</span>}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400 font-semibold uppercase">Responsible Road Authority</dt>
                <dd className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <span className="font-bold text-[#0b2545]">{c.roadAuthority}</span>
                </dd>
                <dd className="text-[10px] text-slate-600 mt-0.5 font-medium">
                  {c.suggestedAuthorityNote || AUTHORITY_DISCLAIMER}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400 font-semibold uppercase">Potholes Detected</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  <span className="text-base font-bold text-[#0b2545]">{c.totalPotholes}</span>{' '}
                  <span className="text-[11px] text-slate-500">
                    {c.severityIsAiEstimate ? '(AI estimate)' : '(Field confirmed)'}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-slate-400 font-semibold uppercase">Field Inspection Status</dt>
                <dd className="font-medium text-slate-800 mt-0.5">{c.inspectionStatus || 'Scheduled'}</dd>
              </div>

              <div>
                <dt className="text-slate-400 font-semibold uppercase">Target Resolution Date</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {c.expectedRepairDate ? fmtDate(c.expectedRepairDate) : 'Under schedule allocation'}
                </dd>
              </div>

              {c.description && (
                <div className="sm:col-span-2 lg:col-span-3 pt-2 border-t border-slate-100">
                  <dt className="text-slate-400 font-semibold uppercase">Citizen Description</dt>
                  <dd className="text-slate-700 italic mt-0.5">&ldquo;{c.description}&rdquo;</dd>
                </div>
              )}
            </dl>

            {c.latestRemark && (
              <div className="mt-4 rounded bg-slate-50 border border-slate-200 p-3 text-xs">
                <span className="font-bold text-[#0b2545]">Official Field Remark: </span>
                <span className="text-slate-700">{c.latestRemark}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
              <a
                className="btn-outline text-xs"
                href={`${API}/api/complaints/${c.ticketId}/report`}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={14} /> Download Official PDF Report
              </a>
              <Link href="/report" className="btn-accent text-xs">
                Report Another Road Defect
              </Link>
            </div>
          </div>

          {/* Progress Timeline Card */}
          <div className="card-pad">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-2">
              <Clock size={16} className="text-[#ea580c]" />
              Official Processing Timeline
            </h2>
            <Timeline items={c.timeline || []} />
          </div>

          {/* Location Map Card */}
          <div className="card-pad">
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#0b2545] flex items-center gap-2">
              <MapPin size={16} className="text-[#ea580c]" />
              Geographic Defect Location
            </h2>
            <p className="text-xs text-slate-500 mb-3">
              Coordinates: {c.location.lat.toFixed(6)}, {c.location.lng.toFixed(6)} · Jurisdiction: {c.roadAuthority}
            </p>
            <ComplaintsMap
              markers={[
                {
                  ticketId: c.ticketId,
                  lat: c.location.lat,
                  lng: c.location.lng,
                  severity: c.severity,
                  status: c.status,
                  wardNumber: c.wardNumber
                }
              ]}
              height={260}
            />
          </div>

          {/* Photographic Evidence Gallery */}
          <div className="card-pad space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0b2545]">
              Photographic Evidence &amp; AI Analysis
            </h2>
            <Photos
              title="Citizen Submitted Photographs"
              urls={c.media?.filter((m: any) => m.kind === 'image').map((m: any) => m.url) || []}
            />
            <Photos
              title="AI Detection &amp; Bounding Boxes"
              urls={
                c.media
                  ?.map((m: any) => (m.kind === 'image' ? m.annotatedUrl || m.url : null))
                  .filter(Boolean) || []
              }
            />
            <Photos title="Inspection Officer Field Photos" urls={c.inspectionPhotos || []} />
            <Photos title="Before-Repair Road Condition" urls={c.beforePhotos || []} />
            <Photos title="Completed Repair Proof &amp; Verification" urls={c.afterPhotos || []} />
          </div>

          <p className="text-center text-xs text-slate-500">{DISCLAIMER}</p>
        </div>
      )}
    </div>
  );
}

export default function Track() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="container-x py-12 text-center">
            <GovLoader text="Loading Road Grievance Status…" />
          </div>
        }
      >
        <Tracker />
      </Suspense>
    </PublicShell>
  );
}
