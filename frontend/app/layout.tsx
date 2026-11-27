import './globals.css';
import 'leaflet/dist/leaflet.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'MargDrishti (मार्गDrishti) — Delhi NCR Civic Road Monitoring Portal',
  description:
    'AI-powered road monitoring, pothole detection, civic reporting, and municipal repair workflows across Delhi NCR. Detect Today. Prevent Tomorrow. (Demonstration Project)',
  keywords: [
    'MargDrishti',
    'मार्गDrishti',
    'Delhi NCR Road Monitoring',
    'Pothole Detection AI',
    'MCD',
    'PWD Delhi',
    'NDMC',
    'NHAI',
    'Civic Grievance'
  ]
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b2545'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="min-h-screen flex flex-col bg-[#f3f5f7] text-slate-800 antialiased font-sans selection:bg-[#ea580c] selection:text-white">
        {children}
      </body>
    </html>
  );
}
