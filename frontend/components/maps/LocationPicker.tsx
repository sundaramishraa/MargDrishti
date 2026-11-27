'use client';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import { DELHI_CENTER } from '@/lib/constants';

const pin = L.divIcon({ className: '', iconSize: [28, 36], iconAnchor: [14, 34],
  html: '<svg width="28" height="36" viewBox="0 0 28 36"><path d="M14 0C6.3 0 0 6.2 0 13.8 0 24 14 36 14 36s14-12 14-22.2C28 6.2 21.7 0 14 0z" fill="#c8201f" stroke="#fff" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="#fff"/></svg>' });

function Clicker({ onPick }: { onPick: (lat: number, lng: number) => void }) { useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) }); return null; }
function Fly({ pos }: { pos: [number, number] | null }) { const m = useMap(); useEffect(() => { if (pos) m.flyTo(pos, Math.max(m.getZoom(), 16), { duration: 0.6 }); }, [pos, m]); return null; }

export default function LocationPicker({ value, onChange, height = 340 }: { value: { lat: number; lng: number } | null; onChange: (lat: number, lng: number) => void; height?: number }) {
  const pos: [number, number] | null = value ? [value.lat, value.lng] : null;
  return (
    <div className="map-frame rounded border border-slate-300" style={{ height, width: '100%' }}>
      <MapContainer center={pos || DELHI_CENTER} zoom={pos ? 16 : 11} minZoom={9} maxBounds={[[28.3, 76.7], [29.0, 77.5]]} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Clicker onPick={onChange} /><Fly pos={pos} />
        {pos && <Marker position={pos} icon={pin} draggable eventHandlers={{ dragend: (e) => { const p = (e.target as L.Marker).getLatLng(); onChange(p.lat, p.lng); } }} />}
      </MapContainer>
    </div>
  );
}
