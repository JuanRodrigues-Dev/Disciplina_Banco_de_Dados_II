'use client';

import { Crosshair } from '@phosphor-icons/react';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { Coordinates, Poi, PoiCategory } from '@/types/poi.types';

interface PoiMapProps {
  pois: Poi[];
  selectedCoords: Coordinates;
  focusedPoiId: string | null;
  onSelectCoords: (coords: Coordinates) => void;
  onSelectPoi: (poi: Poi) => void;
}

const CATEGORY_HEX: Record<PoiCategory, string> = {
  Educação: '#0369a1',
  Lazer: '#047857',
  Saúde: '#be123c',
  Trabalho: '#b45309',
};

function createSelectionPinIcon() {
  return L.divIcon({
    className: 'poi-selection-pin',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:#174b39;border:3px solid #d6ed75;box-shadow:0 4px 12px rgba(23,44,37,0.35);"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export default function PoiMap({
  pois,
  selectedCoords,
  focusedPoiId,
  onSelectCoords,
  onSelectPoi,
}: PoiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const selectionMarkerRef = useRef<L.Marker | null>(null);
  const poiLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectCoordsRef = useRef(onSelectCoords);
  const onSelectPoiRef = useRef(onSelectPoi);

  onSelectCoordsRef.current = onSelectCoords;
  onSelectPoiRef.current = onSelectPoi;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
    }).setView([selectedCoords.lat, selectedCoords.lng], 14);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const poiLayer = L.layerGroup().addTo(map);
    const selectionMarker = L.marker([selectedCoords.lat, selectedCoords.lng], {
      draggable: true,
      icon: createSelectionPinIcon(),
      title: 'Arraste para ajustar a posição do novo ponto',
    }).addTo(map);

    selectionMarker.on('dragend', () => {
      const pos = selectionMarker.getLatLng();
      onSelectCoordsRef.current({ lat: pos.lat, lng: pos.lng });
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const { lat, lng } = event.latlng;
      selectionMarker.setLatLng([lat, lng]);
      onSelectCoordsRef.current({ lat, lng });
    });

    map.on('locationfound', (event: L.LocationEvent) => {
      const { lat, lng } = event.latlng;
      map.setView([lat, lng], 15);
      selectionMarker.setLatLng([lat, lng]);
      onSelectCoordsRef.current({ lat, lng });
    });

    mapRef.current = map;
    poiLayerRef.current = poiLayer;
    selectionMarkerRef.current = selectionMarker;

    return () => {
      map.remove();
      mapRef.current = null;
      poiLayerRef.current = null;
      selectionMarkerRef.current = null;
    };
    // Initial map mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const marker = selectionMarkerRef.current;
    if (!map || !marker) return;

    const current = marker.getLatLng();
    const movedSignificantly =
      Math.abs(current.lat - selectedCoords.lat) > 0.00001 ||
      Math.abs(current.lng - selectedCoords.lng) > 0.00001;

    if (movedSignificantly) {
      marker.setLatLng([selectedCoords.lat, selectedCoords.lng]);
      map.panTo([selectedCoords.lat, selectedCoords.lng], { animate: true });
    }
  }, [selectedCoords]);

  useEffect(() => {
    const layer = poiLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    for (const poi of pois) {
      const [lng, lat] = poi.localizacao.coordinates;
      const isFocused = poi._id === focusedPoiId;
      const color = CATEGORY_HEX[poi.tipo] || '#174b39';

      const circle = L.circleMarker([lat, lng], {
        radius: isFocused ? 11 : 8,
        color: '#ffffff',
        weight: isFocused ? 3 : 2,
        fillColor: color,
        fillOpacity: 0.92,
      });

      const safeName = escapeHtml(poi.nome);
      const safeType = escapeHtml(poi.tipo);
      const safeDesc = poi.descricao ? `<p style="margin:4px 0 0;font-size:12px;color:#475569;">${escapeHtml(poi.descricao)}</p>` : '';

      circle.bindPopup(
        `<div style="min-width:160px;">
          <strong style="font-size:13px;color:#0f172a;">${safeName}</strong>
          <div style="font-size:11px;font-weight:600;color:${color};margin-top:2px;">${safeType}</div>
          ${safeDesc}
        </div>`
      );

      circle.on('click', () => {
        onSelectPoiRef.current(poi);
      });

      circle.addTo(layer);

      if (isFocused) {
        circle.openPopup();
      }
    }
  }, [pois, focusedPoiId]);

  function handleLocateUser() {
    mapRef.current?.locate({ setView: true, maxZoom: 15 });
  }

  return (
    <div className="relative rounded-xl border border-line bg-surface overflow-hidden shadow-xs">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-line bg-surface-subtle">
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <span className="inline-block size-2.5 rounded-full bg-brand ring-2 ring-accent" aria-hidden="true" />
          <span>Clique no mapa ou arraste o marcador para definir o ponto</span>
        </div>
        <button
          type="button"
          onClick={handleLocateUser}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          <Crosshair size={14} weight="bold" aria-hidden="true" />
          Minha posição
        </button>
      </div>
      <div
        ref={containerRef}
        aria-label="Mapa interativo de pontos de interesse"
        className="w-full h-[380px] sm:h-[460px] lg:h-[540px] bg-canvas"
      />
    </div>
  );
}
