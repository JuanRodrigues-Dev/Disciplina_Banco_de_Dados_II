'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createPoiRequest,
  deletePoiRequest,
  fetchPois,
  searchPoisByText,
  updatePoiRequest,
} from '@/lib/poi.api';
import type { CreatePoiPayload, Poi, PoiCategory, UpdatePoiPayload } from '@/types/poi.types';

export function usePois() {
  const [pois, setPois] = useState<Poi[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PoiCategory | 'Todas'>('Todas');
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const trimmed = searchTerm.trim();
        const data = trimmed
          ? await searchPoisByText(trimmed, controller.signal)
          : await fetchPois({ signal: controller.signal });

        if (active) {
          setPois(data);
        }
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Erro ao carregar pontos de interesse.');
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [searchTerm, reloadTick]);

  const filteredPois = useMemo(() => {
    if (selectedCategory === 'Todas') {
      return pois;
    }
    return pois.filter((poi) => poi.tipo === selectedCategory);
  }, [pois, selectedCategory]);

  const createPoi = useCallback(async (payload: CreatePoiPayload) => {
    setIsMutating(true);
    try {
      const created = await createPoiRequest(payload);
      setPois((current) => [created, ...current]);
      return created;
    } finally {
      setIsMutating(false);
    }
  }, []);

  const updatePoi = useCallback(async (id: string, payload: UpdatePoiPayload) => {
    setIsMutating(true);
    try {
      const updated = await updatePoiRequest(id, payload);
      setPois((current) => current.map((poi) => (poi._id === id ? updated : poi)));
      return updated;
    } finally {
      setIsMutating(false);
    }
  }, []);

  const deletePoi = useCallback(async (id: string) => {
    setIsMutating(true);
    try {
      await deletePoiRequest(id);
      setPois((current) => current.filter((poi) => poi._id !== id));
    } finally {
      setIsMutating(false);
    }
  }, []);

  return {
    pois,
    filteredPois,
    isLoading,
    isMutating,
    error,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    reload,
    createPoi,
    updatePoi,
    deletePoi,
  };
}
