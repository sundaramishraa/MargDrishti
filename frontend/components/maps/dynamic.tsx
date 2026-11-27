'use client';
import dynamic from 'next/dynamic';
const Loading = () => <div className="grid h-64 place-items-center rounded border bg-white text-sm text-slate-500">Loading map…</div>;
export const ComplaintsMap = dynamic(() => import('./ComplaintsMap'), { ssr: false, loading: Loading });
export const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false, loading: Loading });
export const TrackingMap = dynamic(() => import('./TrackingMap'), { ssr: false, loading: Loading });
