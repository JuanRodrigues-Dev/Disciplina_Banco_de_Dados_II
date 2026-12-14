import type { GeocodeResult } from '@/types/poi.types';

interface NominatimItem {
  lat: string;
  lon: string;
  display_name: string;
}

export async function geocodeLocation(query: string, signal?: AbortSignal): Promise<GeocodeResult | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', trimmed);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');

  const response = await fetch(url.toString(), {
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Não foi possível consultar o serviço de localização.');
  }

  const results = (await response.json()) as NominatimItem[];
  if (!results.length) {
    return null;
  }

  return {
    lat: Number.parseFloat(results[0].lat),
    lng: Number.parseFloat(results[0].lon),
    displayName: results[0].display_name,
  };
}
