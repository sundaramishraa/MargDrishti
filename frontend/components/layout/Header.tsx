'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { Menu, X, ChevronDown, ExternalLink, PhoneCall } from 'lucide-react';
import AccessibilityBar from './AccessibilityBar';
import { AshokaEmblem, MargDrishtiLogo } from './Emblem';

const NAV_ITEMS = [
  { href: '/', label: 'Home', hiLabel: 'मुख्य पृष्ठ' },
  { href: '/report', label: 'Report Road Damage', hiLabel: 'सड़क क्षति रिपोर्ट' },
  { href: '/track', label: 'Track Complaint', hiLabel: 'शिकायत स्थिति' },
  { href: '/terms', label: 'Terms & Policies', hiLabel: 'नियम व शर्तें' },
  { href: '/contact', label: 'Contact Us', hiLabel: 'संपर्क करें' }
];

const IMPORTANT_LINKS = [
  { href: 'https://morth.nic.in/', label: 'Ministry of Road Transport & Highways (MoRTH)', external: true },
  { href: 'https://nhai.gov.in/', label: 'National Highways Authority of India (NHAI)', external: true },
  { href: 'https://pwd.delhigovt.nic.in/', label: 'Public Works Department (PWD Delhi)', external: true },
  { href: 'https://mcdonline.nic.in/', label: 'Municipal Corporation of Delhi (MCD)', external: true },
  { href: 'https://pgportal.gov.in/', label: 'CPGRAMS Public Grievance Portal', external: true },
  { href: '/guidelines', label: 'Road Safety & Citizen Guidelines', external: false }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [linksDropdownOpen, setLinksDropdownOpen] = useState(false);
  const [mobileLinksOpen, setMobileLinksOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close desktop dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setLinksDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200">
      {/* Animated Indian Tricolor Header Gradient: Orange → White → Light Blue → White → Green */}
      <div className="animated-tricolor-bar" />

      {/* Official Accessibility & Language Toolbar */}
      <AccessibilityBar />

      {/* Main Official Government Header Row */}
      <div className="bg-white border-b border-slate-200 py-2.5">
        <div className="container-x flex flex-wrap items-center justify-between gap-4">
          {/* Left: Ashoka Emblem + MargDrishti Bilingual Identity */}
          <div className="flex items-center gap-3.5">
            <div className="text-[#0b2545] p-1 border-r border-slate-200 pr-3.5 hidden sm:block">
              <AshokaEmblem className="h-12 w-auto" />
            </div>

            <Link href="/" className="flex items-center gap-3 group">
              <MargDrishtiLogo className="h-11 w-auto" />
              <div className="hidden lg:block border-l border-slate-200 pl-3">
                <span className="block text-xs font-bold text-[#0077B6] uppercase tracking-wider">
                  Delhi-NCR Civic Road Infrastructure and Monitoring System
                </span>
                <span className="block text-[11px] font-medium text-slate-500">
                  Detect Today. Prevent Tomorrow.
                </span>
              </div>
            </Link>
          </div>

          {/* Right: NCR Active Status & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#008000] animate-pulse" />
              <span className="font-semibold text-[#0077B6]">NCR Monitoring Active</span>
              <span className="text-slate-400">|</span>
              <span className="text-[11px] text-slate-500">Delhi · Gurugram · Noida · Ghaziabad · Faridabad · Sonipat</span>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              className="p-2 text-slate-700 hover:text-[#0b2545] md:hidden rounded border border-slate-300"
              aria-label="Toggle navigation menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            
          </div>
        </div>
      </div>

      {/* Official Navigation Menu Bar */}
      <div className="bg-[#0b2545] text-white">
        <div className="container-x flex items-center justify-between">
          <nav className="hidden md:flex items-center space-x-1 text-xs font-semibold" aria-label="Main Navigation">
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2.5 transition flex items-center gap-1.5 border-b-2 ${
                    isActive
                      ? 'border-[#ea580c] bg-[#12355b] text-white font-bold'
                      : 'border-transparent text-slate-200 hover:bg-[#12355b] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Important Links Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setLinksDropdownOpen(!linksDropdownOpen)}
                aria-expanded={linksDropdownOpen}
                className={`px-3.5 py-2.5 transition flex items-center gap-1.5 border-b-2 ${
                  linksDropdownOpen
                    ? 'border-[#ea580c] bg-[#12355b] text-white font-bold'
                    : 'border-transparent text-slate-200 hover:bg-[#12355b] hover:text-white'
                }`}
              >
                <span>Important Links</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${linksDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {linksDropdownOpen && (
                <div className="absolute left-0 mt-0 w-72 bg-white text-slate-800 shadow-lg border border-slate-200 rounded-b-md py-1.5 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Citizen & Agency Portals
                  </div>
                  {IMPORTANT_LINKS.map((link) =>
                    link.external ? (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setLinksDropdownOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b2545] transition"
                      >
                        <span>{link.label}</span>
                        <ExternalLink size={12} className="text-slate-400 shrink-0 ml-2" />
                      </a>
                    ) : (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setLinksDropdownOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b2545] transition"
                      >
                        <span>{link.label}</span>
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Remaining Nav Items (Terms & Policies, Contact Us) */}
            {NAV_ITEMS.slice(3).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2.5 transition flex items-center gap-1.5 border-b-2 ${
                    isActive
                      ? 'border-[#ea580c] bg-[#12355b] text-white font-bold'
                      : 'border-transparent text-slate-200 hover:bg-[#12355b] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Side: Helpline & Quick Authority Routing Tags */}
          <div className="hidden lg:flex items-center text-xs text-slate-300 gap-3 py-1">
            <Link href="/login" className="hover:text-white font-semibold text-amber-300 transition">
              Staff Access
            </Link>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Authorities:</span>
              <span className="bg-[#12355b] text-amber-200 px-2 py-0.5 rounded font-mono text-[11px]">
                MCD · PWD · NDMC · DDA · NHAI
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {open && (
          <nav className="container-x flex flex-col divide-y divide-[#12355b] py-2 md:hidden" aria-label="Mobile Navigation">
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`py-2.5 px-2 text-sm transition ${
                    isActive ? 'font-bold text-[#ea580c] bg-[#12355b]' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {item.label} <span className="text-xs text-slate-400">({item.hiLabel})</span>
                </Link>
              );
            })}

            {/* Mobile Accordion for Important Links */}
            <div className="py-1">
              <button
                type="button"
                onClick={() => setMobileLinksOpen(!mobileLinksOpen)}
                className="w-full flex items-center justify-between py-2 px-2 text-sm text-slate-200 hover:text-white"
              >
                <span>
                  Important Links <span className="text-xs text-slate-400">(महत्वपूर्ण लिंक)</span>
                </span>
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${mobileLinksOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileLinksOpen && (
                <div className="bg-[#081b33] rounded mx-2 mb-2 py-1 px-2 flex flex-col space-y-1">
                  {IMPORTANT_LINKS.map((link) =>
                    link.external ? (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between py-1.5 px-2 text-xs text-slate-300 hover:text-white"
                      >
                        <span>{link.label}</span>
                        <ExternalLink size={12} className="text-slate-400 shrink-0 ml-2" />
                      </a>
                    ) : (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="block py-1.5 px-2 text-xs text-slate-300 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Remaining Mobile Links (Terms & Policies, Contact Us) */}
            {NAV_ITEMS.slice(3).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`py-2.5 px-2 text-sm transition ${
                    isActive ? 'font-bold text-[#ea580c] bg-[#12355b]' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {item.label} <span className="text-xs text-slate-400">({item.hiLabel})</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}