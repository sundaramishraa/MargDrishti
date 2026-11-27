'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, ArrowUp, Scale, PhoneCall } from 'lucide-react';
import PublicShell from '@/components/layout/PublicShell';

const SECTIONS = [
  { id: 'sec-1', no: '1', title: 'About This Platform' },
  { id: 'sec-2', no: '2', title: 'Platform Scope & Mandate' },
  { id: 'sec-3', no: '3', title: 'Using the System' },
  { id: 'sec-4', no: '4', title: 'Reporting Road Damage' },
  { id: 'sec-5', no: '5', title: 'Road Inspection and Survey Data' },
  { id: 'sec-6', no: '6', title: 'AI Detection and Automated Results' },
  { id: 'sec-7', no: '7', title: 'Tickets and Status Tracking' },
  { id: 'sec-8', no: '8', title: 'Repair Workflow' },
  { id: 'sec-9', no: '9', title: 'Emergency Protocols' },
  { id: 'sec-10', no: '10', title: 'User Content & Evidence' },
  { id: 'sec-11', no: '11', title: 'Personal Data and Privacy' },
  { id: 'sec-12', no: '12', title: 'Third-Party Services' },
  { id: 'sec-13', no: '13', title: 'System Availability' },
  { id: 'sec-14', no: '14', title: 'Technical Disclaimer' },
  { id: 'sec-15', no: '15', title: 'Limitation of Liability' },
  { id: 'sec-16', no: '16', title: 'Account Suspension & Security' },
  { id: 'sec-17', no: '17', title: 'Changes to These Terms' },
  { id: 'sec-18', no: '18', title: 'Governing Law' },
  { id: 'sec-19', no: '19', title: 'Contact Information' }
];

export default function TermsAndConditions() {
  const [activeSection, setActiveSection] = useState('sec-1');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);

      for (const s of [...SECTIONS].reverse()) {
        const el = document.getElementById(s.id);
        if (el && window.scrollY >= el.offsetTop - 140) {
          setActiveSection(s.id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PublicShell>
      <div className="bg-[#0b2545] text-white py-10 border-b-4 border-[#ea580c]">
        <div className="container-x max-w-5xl space-y-3">
          <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold tracking-wider uppercase">
            <Scale size={16} />
            <span>Statutory Policies &amp; Operating Guidelines</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Terms and Conditions</h1>
          <p className="text-slate-300 text-sm max-w-3xl">
            MargDrishti (मार्गDrishti) — Delhi NCR Road Infrastructure Monitoring &amp; Municipal Coordination System
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300">
            <span>
              Effective Date: <b>24 November 2026</b>
            </span>
            <span>·</span>
            <span className="text-slate-300">
              National Capital Region Unified Civic Infrastructure Framework
            </span>
          </div>
        </div>
      </div>

      <div className="container-x max-w-5xl py-10">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-4 sticky top-28 space-y-4">
            <div className="card-pad bg-white shadow-sm border border-slate-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0b2545] pb-2 border-b border-slate-200 flex items-center gap-1.5">
                <FileText size={15} className="text-[#ea580c]" />
                Table of Contents (19 Sections)
              </h2>
              <nav className="mt-3 space-y-1 max-h-[68vh] overflow-y-auto text-xs" aria-label="Table of Contents">
                {SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className={`block px-2.5 py-1.5 rounded transition ${
                      activeSection === s.id
                        ? 'bg-[#12355b] text-white font-bold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75 mr-1.5">{s.no}.</span>
                    {s.title}
                  </a>
                ))}
              </nav>
            </div>

            <div className="card p-4 bg-red-50 border-red-200 text-xs text-red-900 space-y-2">
              <div className="flex items-center gap-2 font-bold text-red-700">
                <PhoneCall size={16} />
                <span>Urgent Public Safety Hazard?</span>
              </div>
              <p className="leading-relaxed">
                For active road collapse, deep waterlogging accidents, or live traffic hazards, immediately dial national emergency dispatch:
              </p>
              <div className="font-bold text-sm text-red-800 bg-white p-2 rounded border border-red-300 text-center">
                Dial 112 (National Emergency)
              </div>
            </div>
          </aside>

          {/* Legal Document Content */}
          <main className="lg:col-span-8 space-y-8 bg-white p-6 sm:p-10 rounded-md border border-slate-200 shadow-sm leading-relaxed text-slate-700 text-sm">
            <section id="sec-1" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">1.</span> About This Platform
              </h2>
              <p>
                MargDrishti is an AI-powered road monitoring and civic infrastructure coordination platform operational across Delhi NCR.
              </p>
              <p>
                The platform empowers citizens, road inspection officers, municipal administrators, and ward repair teams to report, classify, inspect, assign, monitor, and resolve road surface damage such as potholes and pavement cracks.
              </p>
            </section>

            <section id="sec-2" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">2.</span> Platform Scope &amp; Mandate
              </h2>
              <p>
                The platform facilitates inter-agency road asset tracking across the Municipal Corporation of Delhi (MCD), Public Works Department (PWD Delhi), New Delhi Municipal Council (NDMC), Delhi Development Authority (DDA), National Highways Authority of India (NHAI), and regional development authorities.
              </p>
            </section>

            <section id="sec-3" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">3.</span> Using the System
              </h2>
              <p>Users may access available services including:</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                <li>Registering road surface damage grievances.</li>
                <li>Uploading geo-tagged road photographs or video clips.</li>
                <li>Viewing computer vision model analysis results.</li>
                <li>Tracking grievance tickets through resolution.</li>
                <li>Viewing road inspection corridors and repair progress.</li>
              </ul>
              <p>
                Access to staff administrative features is strictly restricted to authenticated officers. Unauthorized access attempts are logged and audited.
              </p>
            </section>

            <section id="sec-4" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">4.</span> Reporting Road Damage
              </h2>
              <p>
                When submitting a grievance, citizens must ensure that descriptions are accurate, media reflects the reported site, and location coordinates correspond to the defect. Malicious or fraudulent submissions may be rejected.
              </p>
            </section>

            <section id="sec-5" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">5.</span> Road Inspection and Survey Data
              </h2>
              <p>
                Inspection officers upload patrol video feeds, GPX telemetry, and CSV sensor logs. Uploaded survey feeds are ingested to generate discrete per-pothole tickets with precision RTK coordinates.
              </p>
            </section>

            <section id="sec-6" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">6.</span> AI Detection and Automated Results
              </h2>
              <p>
                YOLO computer vision estimates pothole count, contours, and severity. Automated estimates serve as triage indicators and are confirmed on site by assigned civil inspection engineers.
              </p>
            </section>

            <section id="sec-7" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">7.</span> Tickets and Status Tracking
              </h2>
              <p>
                Each registered grievance receives an alphanumeric Ticket ID (e.g. MD-2026-NCR01). Status updates are logged at each workflow milestone from submission to final sign-off.
              </p>
            </section>

            <section id="sec-8" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">8.</span> Repair Workflow &amp; Proof of Completion
              </h2>
              <p>
                Municipal work orders mandate a strict before-and-after verification protocol. No ticket may be marked resolved without uploading clear photographic evidence of the completed resurfacing.
              </p>
            </section>

            <section id="sec-9" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">9.</span> Emergency Protocols
              </h2>
              <p className="font-bold text-red-700">
                MargDrishti is an asynchronous municipal grievance management system. In case of acute accidents or structural road collapse, citizens must contact emergency services at 112.
              </p>
            </section>

            <section id="sec-10" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">10.</span> User Content &amp; Evidence
              </h2>
              <p>
                Users uploading content grant the system authorization to process, analyze, and store imagery for inspection, repair verification, and civic accountability. Citizens should avoid capturing recognizable faces or private personal information.
              </p>
            </section>

            <section id="sec-11" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">11.</span> Personal Data and Privacy
              </h2>
              <p>
                Citizen contact details are safeguarded in accordance with applicable data protection laws. Email addresses and phone numbers are strictly concealed from public interfaces.
              </p>
            </section>

            <section id="sec-12" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">12.</span> Third-Party Services
              </h2>
              <p>
                The platform utilizes mapping tile providers, GIS coordinate APIs, and notification gateways in compliance with relevant technical protocols.
              </p>
            </section>

            <section id="sec-13" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">13.</span> System Availability
              </h2>
              <p>
                The platform aims for high availability across the National Capital Region. Scheduled maintenance windows are communicated in advance.
              </p>
            </section>

            <section id="sec-14" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">14.</span> Technical Disclaimer
              </h2>
              <p>
                AI surface estimates provide automated prioritization assistance and do not supersede certified physical measurements by designated municipal engineers.
              </p>
            </section>

            <section id="sec-15" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">15.</span> Limitation of Liability
              </h2>
              <p>
                System operators maintain grievance tracking and workflow automation in good faith. Actual road repair execution timelines are governed by prevailing weather conditions, materials availability, and statutory jurisdiction.
              </p>
            </section>

            <section id="sec-16" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">16.</span> Account Suspension &amp; Security
              </h2>
              <p>
                Staff accounts with repeated failed authentication or unauthorized access attempts will be suspended pending administrative review.
              </p>
            </section>

            <section id="sec-17" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">17.</span> Changes to These Terms
              </h2>
              <p>
                Operating policies may be revised in accordance with statutory guidelines. Revisions will be published on this portal with updated effective dates.
              </p>
            </section>

            <section id="sec-18" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">18.</span> Governing Law
              </h2>
              <p>
                These terms are governed by the laws of India. Matters arising shall fall under the jurisdiction of competent courts in the National Capital Territory of Delhi.
              </p>
            </section>

            <section id="sec-19" className="scroll-mt-32 space-y-2">
              <h2 className="text-base font-bold text-[#0b2545] border-b pb-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#ea580c]">19.</span> Contact Information
              </h2>
              <p className="font-bold text-[#0b2545]">
                MargDrishti — Road Infrastructure Portal
              </p>
              <p>
                National Capital Region Road Infrastructure &amp; Grievance Management System
              </p>
              <p className="text-xs text-slate-500">
                Official support is provided through designated municipal control rooms and authorized zonal engineering divisions.
              </p>
            </section>
          </main>
        </div>
      </div>

      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-[#0b2545] text-white shadow-lg hover:bg-[#ea580c] transition border border-white/20 focus:outline-none"
        >
          <ArrowUp size={18} />
        </button>
      )}
    </PublicShell>
  );
}
