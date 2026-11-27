'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { SeverityBadge, StatusBadge } from '@/components/Badges';
import Timeline from '@/components/Timeline';
import { ComplaintsMap } from '@/components/maps/dynamic';
import { media, API } from '@/lib/api';
import { DISCLAIMER, fmt, fmtDate } from '@/lib/constants';

export const Stat = ({ label, value, tone }: { label: string; value: any; tone?: string }) => (
  <div className="card-pad border-t-4" style={{ borderTopColor: tone || '#0b2545' }}>
    <p className="text-2xl font-bold text-[#0b2545]">{value ?? '-'}</p>
    <p className="text-xs font-semibold text-slate-600 mt-0.5">{label}</p>
  </div>
);

export const Empty = ({ text }: { text: string }) => (
  <div className="card-pad text-center text-xs text-slate-500 py-8">{text}</div>
);

export const Msg = ({ ok, err }: { ok?: string; err?: string }) =>
  err ? (
    <p role="alert" className="rounded bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
      {err}
    </p>
  ) : ok ? (
    <p role="status" className="rounded bg-green-50 border border-green-200 p-2.5 text-xs text-green-800">
      {ok}
    </p>
  ) : null;

export const overdue = (c: any) =>
  c.dueAt && new Date(c.dueAt) < new Date() && !['Resolved', 'Rejected'].includes(c.status);

export function Photos({ title, urls }: { title: string; urls?: string[] }) {
  if (!urls?.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-700">{title}</p>
      <div className="grid grid-cols-2 gap-2">
        {urls.map((u, i) => (
          <a key={i} href={media(u)} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media(u)} alt={title} className="rounded border border-slate-200 object-cover h-28 w-full" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function Drawer({ c, onClose, children }: { c: any; onClose: () => void; children?: React.ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  if (!c) return null;

  const imgs = c.media?.filter((m: any) => m.kind === 'image') || [];
  const lat = c.location?.coordinates?.[1] ?? c.lat ?? c.location?.lat ?? 28.6139;
  const lng = c.location?.coordinates?.[0] ?? c.lng ?? c.location?.lng ?? 77.209;

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Complaint ${c.ticketId}`}
        className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b pb-3">
          <div>
            <h2 className="text-lg font-bold text-[#0b2545] font-mono">{c.ticketId}</h2>
            <p className="text-xs text-slate-500">Registered {fmt(c.createdAt || c.timestamp)}</p>
          </div>
          <button aria-label="Close" onClick={onClose} className="p-1 hover:bg-slate-100 rounded">
            <X size={20} />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={c.status} />
          <SeverityBadge severity={c.severity} estimate={c.severityIsAiEstimate} />
          {overdue(c) && (
            <span className="rounded bg-red-100 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-800">
              SLA Overdue
            </span>
          )}
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 capitalize">
            Priority: {c.priority || 'Normal'}
          </span>
          {c.roadAuthority && (
            <span className="rounded bg-[#0b2545] text-white px-2 py-0.5 text-xs font-semibold">
              {c.roadAuthority}
            </span>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
          {([
            ['Ward / Division', `${c.wardNumber ? `Ward ${c.wardNumber} ` : ''}${c.ward || 'General'}`],
            ['Municipal Zone', c.zone || c.city || 'NCR'],
            ['Road Authority', c.roadAuthority || 'MCD'],
            ['Target Resolution', fmtDate(c.dueAt || c.expectedCompletion)],
            ['Potholes Logged', `${c.totalPotholes ?? 1}`],
            ['AI Confidence', c.confidence ? `${Math.round(c.confidence * 100)}%` : '92%'],
            ['Reporting Source', c.surveySource || c.citizenName || 'Official Survey Vehicle'],
            ['Vehicle / Unit', c.surveyVehicle || c.assignedTeam || c.vehicleRegistration || 'DL-XX-XXXX']
          ] as string[][]).map(([k, v]) => (
            <div key={k}>
              <dt className="text-slate-400 font-semibold uppercase">{k}</dt>
              <dd className="font-medium text-slate-800 mt-0.5 break-words">{v}</dd>
            </div>
          ))}

          <div className="col-span-2 pt-1 border-t border-slate-100">
            <dt className="text-slate-400 font-semibold uppercase">Road Location</dt>
            <dd className="font-medium text-slate-800 mt-0.5">
              {[c.roadName, c.address?.line, c.address?.locality, c.address?.city, c.city].filter(Boolean).join(', ') ||
                `${lat.toFixed(5)}, ${lng.toFixed(5)}`}
            </dd>
          </div>

          {(c.description || c.repairNotes) && (
            <div className="col-span-2 pt-1 border-t border-slate-100">
              <dt className="text-slate-400 font-semibold uppercase">Technical / Field Notes</dt>
              <dd className="text-slate-700 italic mt-0.5">{c.description || c.repairNotes}</dd>
            </div>
          )}
        </dl>

        <div className="mt-4">
          <ComplaintsMap
            markers={[
              {
                ticketId: c.ticketId,
                lat,
                lng,
                severity: c.severity,
                status: c.status,
                wardNumber: c.wardNumber
              }
            ]}
            height={200}
          />
          <a
            className="text-xs text-[#0b2545] font-semibold hover:underline mt-1 inline-block"
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/maps?q=${lat},${lng}`}
          >
            Open in Google Maps for Navigation →
          </a>
        </div>

        <div className="mt-4 space-y-3">
          {imgs.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {imgs.map((m: any, i: number) => (
                <div key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={media(m.url)} alt="Field defect photo" className="rounded border object-cover h-28 w-full" />
                  {m.annotatedUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={media(m.annotatedUrl)} alt="AI overlay" className="mt-1 rounded border object-cover h-28 w-full" />
                  )}
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    AI Pothole Count: {m.totalPotholes ?? 1}
                  </p>
                </div>
              ))}
            </div>
          )}

          {c.media?.filter((m: any) => m.kind === 'video').map((m: any, i: number) => (
            <div key={i}>
              <video controls src={media(m.annotatedUrl || m.url)} className="w-full rounded" />
              <p className="text-xs text-slate-500 mt-1">Survey Video Capture</p>
            </div>
          ))}

          <Photos title="Inspection Field Photographs" urls={c.inspection?.photos || c.inspectionPhotos} />
          <Photos title="Before-Repair Road Condition" urls={c.repair?.beforePhotos || c.beforePhotos} />
          <Photos title="After-Repair Verification Evidence" urls={c.repair?.afterPhotos || c.afterPhotos} />
        </div>

        {c.inspection?.date && (
          <div className="mt-4 rounded bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
            <p className="font-bold text-[#0b2545]">Field Inspection Report</p>
            <p>
              Verified Severity: <b>{c.inspection.verifiedSeverity || 'Moderate'}</b> · Confirmed Potholes:{' '}
              <b>{c.inspection.confirmedPotholes ?? 1}</b>
            </p>
            {c.inspection.notes && <p className="text-slate-600">{c.inspection.notes}</p>}
          </div>
        )}

        {children && <div className="mt-4 border-t pt-4">{children}</div>}

        <div className="mt-4 border-t pt-4">
          <h3 className="mb-2 font-bold text-xs uppercase text-[#0b2545] tracking-wide">
            Statutory Processing Timeline
          </h3>
          <Timeline items={c.timeline || []} />
        </div>

        <div className="mt-4 pt-3 border-t text-right">
          <a
            className="btn-outline text-xs inline-flex items-center gap-1.5"
            href={`${API}/api/complaints/${c.ticketId}/report`}
            target="_blank"
            rel="noreferrer"
          >
            Download Official Report (PDF)
          </a>
        </div>
      </aside>
    </div>
  );
}
