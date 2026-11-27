// import Link from 'next/link';
// import { AshokaEmblem } from './Emblem';

// export default function Footer() {
//   return (
//     <footer className="mt-16 bg-[#06162a] text-slate-300 text-xs border-t-4 border-[#ea580c]">
//       <div className="container-x py-10 grid gap-8 md:grid-cols-2 lg:grid-cols-5">
//         {/* Col 1: Identity */}
//         <div className="lg:col-span-2 space-y-3">
//           <div className="flex items-center gap-3">
//             <AshokaEmblem className="h-10 w-auto text-slate-300" />
//             <div>
//               <p className="font-bold text-white text-sm">MargDrishti (मार्गDrishti)</p>
//               <p className="text-[11px] text-slate-400">Delhi NCR Road Infrastructure Monitoring Portal</p>
//             </div>
//           </div>
//           <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
//             AI-powered road surface defect classification, RTK GPS survey mapping, and inter-agency municipal maintenance workflow tracking across Delhi and the National Capital Region.
//           </p>
//           <div className="rounded border border-slate-700 bg-slate-900/60 p-2.5 text-[11px] text-slate-300">
//             <p className="font-semibold text-white">Public Infrastructure Monitoring</p>
//             <p className="mt-0.5 text-slate-400">
//               Coordinating road maintenance with MCD, PWD Delhi, NDMC, DDA, NHAI, and regional development authorities.
//             </p>
//           </div>
//         </div>

//         {/* Col 2: Civic Services */}
//         <div>
//           <p className="font-bold text-white text-xs uppercase tracking-wider mb-3">Civic Services</p>
//           <ul className="space-y-2">
//             <li>
//               <Link href="/report" className="hover:text-[#ea580c] transition">Report Road Damage / Pothole</Link>
//             </li>
//             <li>
//               <Link href="/track" className="hover:text-[#ea580c] transition">Track Complaint Status</Link>
//             </li>
//             <li>
//               <Link href="/inspector/dashboard" className="hover:text-[#ea580c] transition">Road Survey Vehicle Unit</Link>
//             </li>
//             <li>
//               <Link href="/ward/dashboard" className="hover:text-[#ea580c] transition">Ward Repair Operations</Link>
//             </li>
//             <li>
//               <Link href="/admin/dashboard" className="hover:text-[#ea580c] transition">Regional GIS Administration</Link>
//             </li>
//           </ul>
//         </div>

//         {/* Col 3: Road Authorities (NCR) */}
//         <div>
//           <p className="font-bold text-white text-xs uppercase tracking-wider mb-3">Road Authorities</p>
//           <ul className="space-y-2 text-[11px] text-slate-400">
//             <li>
//               <span className="font-semibold text-slate-200">MCD:</span> Municipal Corporation of Delhi
//             </li>
//             <li>
//               <span className="font-semibold text-slate-200">PWD Delhi:</span> Public Works Department
//             </li>
//             <li>
//               <span className="font-semibold text-slate-200">NDMC:</span> New Delhi Municipal Council
//             </li>
//             <li>
//               <span className="font-semibold text-slate-200">DDA:</span> Delhi Development Authority
//             </li>
//             <li>
//               <span className="font-semibold text-slate-200">NHAI:</span> National Highways Authority
//             </li>
//             <li>
//               <span className="font-semibold text-slate-200">NCR Bodies:</span> GMDA · NOIDA · GDA
//             </li>
//           </ul>
//         </div>

//         {/* Col 4: Public Safety & Emergency */}
//         <div>
//           <p className="font-bold text-white text-xs uppercase tracking-wider mb-3">Emergency &amp; Safety</p>
//           <div className="space-y-2 text-[11px]">
//             <p className="text-slate-400">
//               For acute road collapse, severe vehicle accidents, or immediate public hazards:
//             </p>
//             <div className="bg-[#12355b] p-2.5 rounded border border-[#1e4878]">
//               <p className="font-bold text-white">Emergency Assistance:</p>
//               <p className="text-sm font-bold text-[#ea580c]">Dial 112 (National Emergency)</p>
//               <p className="text-[10px] text-slate-300">Delhi Traffic Police Helpline: 1095</p>
//             </div>
//             <div className="pt-1">
//               <Link href="/terms" className="text-[#ea580c] hover:underline font-semibold block">
//                 Terms of Service &amp; Policies →
//               </Link>
//               <Link href="/about" className="text-slate-400 hover:text-white transition text-[11px]">
//                 Platform Architecture
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Bottom Bar */}
//       <div className="border-t border-[#12355b] py-3.5 bg-[#040e1b]">
//         <div className="container-x flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
//           <p>
//             © {new Date().getFullYear()} MargDrishti (मार्गDrishti) — Road Infrastructure Monitoring Portal. Government of India / Delhi NCR.
//           </p>
//           <div className="flex items-center gap-4">
//             <Link href="/terms" className="hover:text-white">Terms of Use</Link>
//             <span>·</span>
//             <Link href="/about#privacy" className="hover:text-white">Privacy Notice</Link>
//             <span>·</span>
//             <Link href="/login" className="hover:text-white font-semibold text-amber-300">Staff Access</Link>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }



import Link from 'next/link';
import { AshokaEmblem, MargDrishtiLogo } from './Emblem';
import { Menu, X, ChevronDown, ExternalLink, PhoneCall } from 'lucide-react';

const PROJECT_CONTACT = {
  location: 'New Delhi, Delhi, India',
  email: 'contact@margdrishti.in',
};

const IMPORTANT_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Report a Road Issue', href: '/report' },
  { label: 'Track Complaint Status', href: '/track' },
  { label: 'Road Survey Unit', href: '/inspector/dashboard' },
  { label: 'Ward Repair Operations', href: '/ward/dashboard' },
  { label: 'Regional GIS Dashboard', href: '/admin/dashboard' },
  { label: 'About MargDrishti', href: '/about' },
];

const GOV_AUTHORITIES = [
  { name: 'Delhi Government', abbr: 'GNCTD', url: 'https://delhi.gov.in/' },
  { name: 'Public Works Department, Delhi', abbr: 'PWD Delhi', url: 'https://www.pwddelhi.gov.in/' },
  { name: 'Municipal Corporation of Delhi', abbr: 'MCD', url: 'https://mcdonline.nic.in/' },
  { name: 'New Delhi Municipal Council', abbr: 'NDMC', url: 'https://www.ndmc.gov.in/' },
  { name: 'Delhi Development Authority', abbr: 'DDA', url: 'https://dda.gov.in/' },
  { name: 'National Highways Authority of India', abbr: 'NHAI', url: 'https://nhai.gov.in/' },
];

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#06162a] text-slate-300 text-xs border-t-4 border-[#ea580c]">
      <div className="container-x py-10 grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        {/* Col 1: Brand & Platform Identity */}
        <div className="lg:col-span-2 space-y-3.5">
          <div className="flex items-center gap-3">
            <AshokaEmblem className="h-10 w-auto text-slate-300" />
            <div className="h-8 w-[1px] bg-slate-700" aria-hidden="true" />
            <div>
              <p className="font-bold text-white text-sm tracking-tight">
                MargDrishti (मार्गDrishti)
              </p>
              <p className="text-[11px] text-[#ea580c] font-medium">
                AI-Powered Road Monitoring &amp; Pothole Detection Platform
              </p>
            </div>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed max-w-md">
            MargDrishti leverages computer vision defect classification, perceptual deduplication, and GIS mapping to detect road surface damage early, enhance commuter safety, and streamline civic infrastructure maintenance workflows across Delhi NCR.
          </p>

          <div className="rounded border border-slate-700/80 bg-slate-900/60 p-3 text-[11px] text-slate-300 max-w-md">
            <p className="font-semibold text-white">Civic Infrastructure Intelligence Initiative</p>
            <p className="mt-1 text-slate-400 leading-relaxed">
              Independent civic-technology platform built to assist citizens and road maintenance workflows. Not an official Government of India or Delhi Government department portal.
            </p>
          </div>
        </div>

        {/* Col 2: Important Links */}
        <div>
          <h2 className="font-bold text-white text-xs uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-800">
            Important Links
          </h2>
          <ul className="space-y-2">
            {IMPORTANT_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 hover:text-[#ea580c] transition inline-flex items-center gap-1.5"
                >
                  <span className="text-[#ea580c] text-[10px]" aria-hidden="true">›</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Government & Civic Authorities */}
        <div>
          <h2 className="font-bold text-white text-xs uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-800">
            Government &amp; Civic Authorities
          </h2>
          <ul className="space-y-2 text-[11px]">
            {GOV_AUTHORITIES.map((auth) => (
              <li key={auth.url}>
                <a
                  href={auth.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-300 hover:text-[#ea580c] transition inline-flex items-baseline gap-1.5 group"
                  aria-label={`${auth.name} (opens in a new tab)`}
                >
                  <span className="font-semibold text-slate-200 group-hover:text-[#ea580c] transition">
                    {auth.abbr}:
                  </span>
                  <span className="text-slate-400 group-hover:text-slate-200 transition">
                    {auth.name} ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Contact, Location & Emergency Safety */}
        <div>
          <h2 className="font-bold text-white text-xs uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-800">
            Contact &amp; Helplines
          </h2>
          <div className="space-y-3 text-[11px]">
            <div className="space-y-1.5 text-slate-300">
              <p>
                <span className="font-semibold text-white block">Project Location:</span>
                <span className="text-slate-400">{PROJECT_CONTACT.location}</span>
              </p>
              <p>
                <span className="font-semibold text-white block">Contact Us (Email):</span>
                <a
                  href={`mailto:${PROJECT_CONTACT.email}`}
                  className="text-[#ea580c] hover:underline font-medium break-all"
                >
                  {PROJECT_CONTACT.email}
                </a>
              </p>
            </div>

            <div className="bg-[#12355b] p-2.5 rounded border border-[#1e4878]">
              <p className="font-bold text-white">Emergency Assistance:</p>
              <p className="text-sm font-bold text-[#ea580c]">Dial 112 (National Emergency)</p>
              <p className="text-[10px] text-slate-300 mt-0.5">Delhi Traffic Police Helpline: 1095</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#12355b] py-3.5 bg-[#040e1b]">
        <div className="container-x flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
          <p>
            Copyright © 2026 मार्गDrishti. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link href="/about#privacy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms" className="hover:text-white transition">
              Terms of Service
            </Link>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${PROJECT_CONTACT.email}`} className="hover:text-white transition">
              Contact Us
            </a>
            <span aria-hidden="true">·</span>
            <div className="py-2.5 px-2 flex items-center justify-between text-xs text-amber-300">
              <span className="text-slate-400">24x7 NCR Road Helpline: </span>
              <a href="tel:1800110000" className="flex items-center gap-1.5 font-bold">
                <PhoneCall size={14} />
                <span>1800-11-0000</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}