'use client';
import { MapContainer, TileLayer, CircleMarker, Circle, Polyline, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';

export type LL = { lat: number; lng: number };
function Fit({ a, b, tick }: { a: LL; b: LL | null; tick: number }) {
  const map = useMap();
  useEffect(() => { // re-fit only on first fix / when the user presses "Re-centre", so panning is never fought
    const pts: L.LatLngTuple[] = [[a.lat, a.lng]]; if (b) pts.push([b.lat, b.lng]);
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 17 });
  }, [tick]); // eslint-disable-line
  return null;
}
export default function TrackingMap({ dest, me, accuracy, route, tick }: { dest: LL; me: LL | null; accuracy?: number; route: [number, number][] | null; tick: number }) {
  return (
    <div className="map-frame rounded border border-slate-300" style={{ height: 320, width: '100%' }}>
      <MapContainer center={[dest.lat, dest.lng]} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <CircleMarker center={[dest.lat, dest.lng]} radius={10} pathOptions={{ color: '#fff', weight: 3, fillColor: '#c8201f', fillOpacity: 1 }} />
        {me && <>
          {accuracy ? <Circle center={[me.lat, me.lng]} radius={accuracy} pathOptions={{ color: '#1a73e8', weight: 1, fillOpacity: 0.12 }} /> : null}
          <CircleMarker center={[me.lat, me.lng]} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }} />
          <Polyline positions={route || [[me.lat, me.lng], [dest.lat, dest.lng]]} pathOptions={{ color: '#1a73e8', weight: route ? 5 : 3, dashArray: route ? undefined : '6 8', opacity: 0.85 }} />
          <Fit a={me} b={dest} tick={tick} /></>}
      </MapContainer>
    </div>
  );
}
