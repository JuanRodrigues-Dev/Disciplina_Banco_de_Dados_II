'use client';

import { useCallback, useRef, useState } from 'react';
import { geocodeLocation } from '@/lib/nominatim.api';
import type { GeocodeResult } from '@/types/poi.types';

export function useGeocodeSearch() {
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string): Promise<GeocodeResult | null> => {
    const trimmed = query.trim();
    if (!trimmed) {
      setError('Digite um endereço ou referência para buscar no mapa.');
      return null;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    setError(null);

    try {
      const result = await geocodeLocation(trimmed, controller.signal);
      if (!result) {
        setError('Nenhum local encontrado para essa busca.');
        return null;
      }
      return result;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return null;
      }
      setError(err instanceof Error ? err.message : 'Erro ao buscar localização.');
      return null;
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    search,
    isSearching,
    error,
    clearError,
  };
}
