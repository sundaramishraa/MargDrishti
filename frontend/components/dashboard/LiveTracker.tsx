'use client';
// Ward-officer live location + navigation to a complaint.
// Privacy: nothing starts until the officer presses "Start live tracking" AND the browser permission prompt is accepted.
// Positions stay in this browser tab (state only): they are never sent to the MargDrishti server.
import { useEffect, useRef, useState } from 'react';
import { Navigation, Radio, Square, ExternalLink } from 'lucide-react';
import { TrackingMap } from '@/components/maps/dynamic';

type Fix = { lat: number; lng: number; acc: number; at: number };
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, rad = (x: number) => (x * Math.PI) / 180, dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const fmtKm = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`);

export default function LiveTracker({ dest }: { dest: { lat: number; lng: number } }) {
  const [status, setStatus] = useState<'idle' | 'asking' | 'tracking' | 'denied' | 'error'>('idle');
  const [fix, setFix] = useState<Fix | null>(null); const [msg, setMsg] = useState(''); const [tick, setTick] = useState(0);
  const [route, setRoute] = useState<{ pts: [number, number][]; km: number; min: number } | null>(null);
  const watch = useRef<number | null>(null); const lastRoute = useRef<{ at: number; lat: number; lng: number } | null>(null);

  const stop = () => {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null; lastRoute.current = null; setFix(null); setRoute(null); setMsg(''); setStatus('idle');
  };
  useEffect(() => () => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); }, []); // stop when the panel closes

  function start() {
    if (!('geolocation' in navigator)) { setStatus('error'); setMsg('This browser does not support location access.'); return; }
    setStatus('asking'); setMsg('');
    watch.current = navigator.geolocation.watchPosition(
      (p) => { setStatus('tracking'); setMsg(''); setFix((old) => { if (!old) setTick((t) => t + 1); return { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, at: p.timestamp }; }); },
      (e) => {
        if (e.code === e.PERMISSION_DENIED) { stop(); setStatus('denied'); setMsg('Location permission was denied. Allow location for this site in the browser address-bar settings, then press Start again.'); }
        else if (e.code === e.POSITION_UNAVAILABLE) setMsg('Your position is currently unavailable. Still trying…');
        else setMsg('Timed out waiting for a GPS fix. Still trying…');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }

  // Optional road route from the public OSRM demo server, throttled (>=30 s and >=150 m between requests).
  useEffect(() => {
    if (!fix || status !== 'tracking') return;
    const l = lastRoute.current;
    if (l && (Date.now() - l.at < 30000 || km(l, fix) < 0.15)) return;
    lastRoute.current = { at: Date.now(), lat: fix.lat, lng: fix.lng };
    const ctl = new AbortController();
    fetch(`https://router.project-osrm.org/route/v1/driving/${fix.lng},${fix.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`, { signal: ctl.signal })
      .then((r) => r.json()).then((j) => { const r = j.routes?.[0]; if (r) setRoute({ pts: r.geometry.coordinates.map((c: number[]) => [c[1], c[0]]), km: r.distance / 1000, min: r.duration / 60 }); })
      .catch(() => {});
    return () => ctl.abort();
  }, [fix, status, dest.lat, dest.lng]);

  const d = fix ? km(fix, dest) : null;
  const gmaps = `https://www.google.com/maps/dir/?api=1${fix ? `&origin=${fix.lat},${fix.lng}` : ''}&destination=${dest.lat},${dest.lng}&travelmode=driving`;
  const osm = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fix ? `${fix.lat}%2C${fix.lng}` : ''}%3B${dest.lat}%2C${dest.lng}`;

  return (
    <div className="space-y-3 rounded border border-slate-200 p-3">
      <h3 className="flex items-center gap-2 font-semibold"><Navigation size={16} />Navigate to this location</h3>
      {status === 'tracking' || status === 'asking' ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded bg-red-600 px-3 py-2 text-sm font-semibold text-white">
          <span className="flex items-center gap-2"><span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-white" /></span><Radio size={14} />{status === 'asking' ? 'Waiting for location permission…' : 'LIVE LOCATION ON'}</span>
          <button onClick={stop} className="flex items-center gap-1 rounded bg-white px-3 py-1 text-red-700"><Square size={12} fill="currentColor" />Stop tracking</button></div>
      ) : (
        <div className="space-y-2"><p className="text-xs text-slate-600">Tracking is off. When you start, your browser will ask for permission to use your location. It is used only on this screen and is not sent to the server.</p>
          <button className="btn-primary" onClick={start}><Radio size={16} />Start live tracking</button></div>)}
      {msg && <p role="alert" className={`text-sm ${status === 'denied' || status === 'error' ? 'text-red-700' : 'text-amber-800'}`}>{msg}</p>}
      {status === 'tracking' && fix && <>
        <TrackingMap dest={dest} me={fix} accuracy={fix.acc} route={route?.pts || null} tick={tick} />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span><b>{d !== null ? fmtKm(d) : '-'}</b> straight-line{route ? <> · <b>{fmtKm(route.km)}</b> by road (~{Math.max(1, Math.round(route.min))} min)</> : ' (road route loading or unavailable)'} · GPS ±{Math.round(fix.acc)} m</span><button className="text-navy-700 underline" onClick={() => setTick((t) => t + 1)}>Re-centre map</button></div>
        <p className="text-xs text-slate-500"><span className="inline-block h-2 w-2 rounded-full bg-[#1a73e8]" /> You &nbsp; <span className="inline-block h-2 w-2 rounded-full bg-[#c8201f]" /> Complaint location</p></>}
      <div className="flex flex-wrap gap-3 text-sm"><a className="btn-outline" href={gmaps} target="_blank" rel="noreferrer"><ExternalLink size={14} />Google Maps directions</a><a className="btn-outline" href={osm} target="_blank" rel="noreferrer"><ExternalLink size={14} />OpenStreetMap directions</a></div>
    </div>
  );
}
