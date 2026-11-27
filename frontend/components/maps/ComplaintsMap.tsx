'use client';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON } from 'react-leaflet';
import { DELHI_CENTER, SEVERITY_COLOR } from '@/lib/constants';

export type Marker = { ticketId: string; lat: number; lng: number; severity: string; status: string; wardNumber?: number; potholes?: number };
export default function ComplaintsMap({ markers, height = 420, zoom = 10, boundaries, link }: { markers: Marker[]; height?: number; zoom?: number; boundaries?: any; link?: (m: Marker) => string }) {
  const center: [number, number] = markers.length === 1 ? [markers[0].lat, markers[0].lng] : DELHI_CENTER;
  return (
    <div className="map-frame rounded border border-slate-300" style={{ height, width: '100%' }}>
      <MapContainer center={center} zoom={markers.length === 1 ? 16 : zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {boundaries?.features?.length > 0 && <GeoJSON data={boundaries} style={{ color: '#1a4a94', weight: 1, fillOpacity: 0.03 }} />}
        {markers.map((m) => (
          <CircleMarker key={m.ticketId} center={[m.lat, m.lng]} radius={8} pathOptions={{ color: '#fff', weight: 2, fillColor: SEVERITY_COLOR[m.severity] || '#6b7280', fillOpacity: 0.95 }}>
            <Popup><div className="text-sm"><p className="font-semibold">{m.ticketId}</p><p className="capitalize">Severity: {m.severity === 'unassessed' ? 'not assessed' : m.severity}</p><p>{m.status}</p>{m.wardNumber && <p>Ward {m.wardNumber}</p>}{link && <a className="text-navy-700 underline" href={link(m)}>Open</a>}</div></Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
