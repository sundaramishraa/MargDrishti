import Link from 'next/link';
import PublicShell from '@/components/layout/PublicShell';
import { Shield, Cpu, MapPin, Scale, ExternalLink } from 'lucide-react';

export default function About() {
  return (
    <PublicShell>
      <div className="container-x max-w-4xl space-y-8 py-10">
        <div className="space-y-2 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#12355b] uppercase tracking-wider">
              National Capital Region Civic Infrastructure Monitoring
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#0b2545]">About MargDrishti (मार्गDrishti)</h1>
          <p className="text-sm font-semibold text-[#ea580c]">
            Detect Today. Prevent Tomorrow.
          </p>
        </div>

        <div className="card-pad border-l-4 border-l-[#12355b] bg-slate-50 space-y-2 text-xs text-slate-800">
          <p className="font-bold text-sm text-[#0b2545]">MargDrishti Civic Infrastructure Platform</p>
          <p className="leading-relaxed">
            MargDrishti provides unified AI-powered pavement condition intelligence, defect triage, and inter-agency coordination for road networks across Delhi and the National Capital Region (NCR).
          </p>
        </div>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-[#0b2545] flex items-center gap-2">
            <Cpu size={18} className="text-[#ea580c]" />
            Platform Purpose &amp; Technology Architecture
          </h2>
          <p>
            Road surface defects such as potholes, longitudinal depressions, and edge ravelling pose acute hazards to two-wheelers, public transit buses, and emergency vehicles across the dense corridors of the National Capital Region (NCR).
          </p>
          <p>
            MargDrishti combines deep learning computer vision (YOLO multi-scale bounding-box inference), real-time RTK GPS coordinate mapping, multi-authority municipal routing, and end-to-end work order tracking to demonstrate how road monitoring can be transformed from delayed reactive patching into transparent, data-driven preventative governance.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3 text-xs">
          <div className="card-pad border-t-4 border-t-[#0b2545] space-y-1.5">
            <h3 className="font-bold text-[#0b2545] text-sm">Computer Vision Engine</h3>
            <p className="text-slate-600">
              Evaluates uploaded photos and survey video streams to detect pothole contours, assign confidence probabilities, and estimate surface defect severity.
            </p>
          </div>
          <div className="card-pad border-t-4 border-t-[#ea580c] space-y-1.5">
            <h3 className="font-bold text-[#0b2545] text-sm">NCR Authority Routing</h3>
            <p className="text-slate-600">
              Intelligently directs grievances to MCD, PWD Delhi, NDMC, DDA, or NHAI based on road classification, right-of-way width, and geographic coordinates.
            </p>
          </div>
          <div className="card-pad border-t-4 border-t-[#15803d] space-y-1.5">
            <h3 className="font-bold text-[#0b2545] text-sm">Mobile Survey Fleet</h3>
            <p className="text-slate-600">
              Supports automated video stream ingestion, GPX corridor telemetry, and discrete per-pothole ticket dispatch for inspection patrols (Vehicle DL-01-MD-2026).
            </p>
          </div>
        </section>

        <section id="privacy" className="space-y-2 text-sm text-slate-700 border-t pt-6">
          <h2 className="text-lg font-bold text-[#0b2545] flex items-center gap-2">
            <Shield size={18} className="text-[#ea580c]" />
            Privacy &amp; Data Safeguards
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            Citizen email addresses and telephone numbers collected during complaint verification are treated confidentially and are never exposed publicly on the tracking dashboard. Data collected is strictly utilized for road maintenance routing, field inspection, and municipal SLA resolution.
          </p>
        </section>

        <section id="terms" className="space-y-2 text-sm text-slate-700 border-t pt-6">
          <h2 className="text-lg font-bold text-[#0b2545] flex items-center gap-2">
            <Scale size={18} className="text-[#ea580c]" />
            Terms of Use &amp; Legal Framework
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            The full 19-section Terms and Conditions document governs the use of MargDrishti, including AI accuracy disclaimers, survey data, repair workflows, and limitation of liability.
          </p>
          <div className="pt-1">
            <Link href="/terms" className="btn-primary text-xs inline-flex items-center gap-1.5">
              <span>Read Full Terms and Conditions (19 Sections)</span>
              <ExternalLink size={13} />
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
