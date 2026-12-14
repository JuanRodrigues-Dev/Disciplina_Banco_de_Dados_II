'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';
import { LocationSearchBar } from '@/components/LocationSearchBar';
import { PoiForm } from '@/components/PoiForm';
import { PoiList } from '@/components/PoiList';
import { ToastBanner, type ToastMessage } from '@/components/ToastBanner';
import { useGeocodeSearch } from '@/hooks/useGeocodeSearch';
import { usePois } from '@/hooks/usePois';
import type { PoiFormValues } from '@/schemas/poi.schema';
import type { Coordinates, Poi } from '@/types/poi.types';

const DEFAULT_CENTER: Coordinates = {
  lat: -6.8863,
  lng: -38.5559,
};

const PoiMap = dynamic(() => import('@/components/PoiMap'), {
  ssr: false,
  loading: () => (
    <div
      aria-busy="true"
      aria-label="Carregando mapa interativo"
      className="rounded-xl border border-line bg-surface overflow-hidden shadow-xs animate-pulse"
    >
      <div className="h-11 border-b border-line bg-surface-subtle px-4 flex items-center justify-between">
        <div className="h-3.5 w-56 rounded bg-line" />
        <div className="h-7 w-28 rounded-lg bg-line" />
      </div>
      <div className="w-full h-[380px] sm:h-[460px] lg:h-[540px] bg-canvas" />
    </div>
  ),
});

export function PoiWorkspace() {
  const {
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
  } = usePois();

  const {
    search: searchAddress,
    isSearching: isGeocoding,
    error: geocodeError,
    clearError: clearGeocodeError,
  } = useGeocodeSearch();

  const [selectedCoords, setSelectedCoords] = useState<Coordinates>(DEFAULT_CENTER);
  const [focusedPoiId, setFocusedPoiId] = useState<string | null>(null);
  const [editingPoi, setEditingPoi] = useState<Poi | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  const handleGeocodeSearch = useCallback(
    async (query: string) => {
      const result = await searchAddress(query);
      if (result) {
        setSelectedCoords({ lat: result.lat, lng: result.lng });
        setFocusedPoiId(null);
        showToast('success', `Mapa centralizado em: ${result.displayName}`);
      }
    },
    [searchAddress, showToast]
  );

  const handleFocusPoi = useCallback((poi: Poi) => {
    const [lng, lat] = poi.localizacao.coordinates;
    setFocusedPoiId(poi._id);
    setSelectedCoords({ lat, lng });
  }, []);

  const handleEditPoi = useCallback((poi: Poi) => {
    const [lng, lat] = poi.localizacao.coordinates;
    setEditingPoi(poi);
    setFocusedPoiId(poi._id);
    setSelectedCoords({ lat, lng });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingPoi(null);
  }, []);

  const handleSubmitForm = useCallback(
    async (values: PoiFormValues) => {
      const payload = {
        nome: values.nome,
        descricao: values.descricao,
        tipo: values.tipo,
        localizacao: {
          type: 'Point' as const,
          coordinates: [selectedCoords.lng, selectedCoords.lat] as [number, number],
        },
      };

      try {
        if (editingPoi) {
          const updated = await updatePoi(editingPoi._id, payload);
          setEditingPoi(null);
          setFocusedPoiId(updated._id);
          showToast('success', `Ponto "${updated.nome}" atualizado com sucesso.`);
        } else {
          const created = await createPoi(payload);
          setFocusedPoiId(created._id);
          showToast('success', `Ponto "${created.nome}" salvo com sucesso.`);
        }
      } catch (err) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Não foi possível salvar o ponto.'
        );
      }
    },
    [createPoi, editingPoi, selectedCoords, showToast, updatePoi]
  );

  const handleDeletePoi = useCallback(
    async (poi: Poi) => {
      const confirmed = window.confirm(`Deseja remover o ponto "${poi.nome}"?`);
      if (!confirmed) return;

      try {
        await deletePoi(poi._id);
        if (editingPoi?._id === poi._id) {
          setEditingPoi(null);
        }
        if (focusedPoiId === poi._id) {
          setFocusedPoiId(null);
        }
        showToast('success', `Ponto "${poi.nome}" removido.`);
      } catch (err) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Não foi possível remover o ponto.'
        );
      }
    },
    [deletePoi, editingPoi, focusedPoiId, showToast]
  );

  return (
    <div className="flex flex-col gap-5">
      <LocationSearchBar
        onGeocodeSearch={handleGeocodeSearch}
        isGeocoding={isGeocoding}
        geocodeError={geocodeError}
        onClearGeocodeError={clearGeocodeError}
        poiSearchTerm={searchTerm}
        onPoiSearchChange={setSearchTerm}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] items-start gap-5">
        <div className="flex flex-col gap-5 min-w-0">
          <PoiMap
            pois={filteredPois}
            selectedCoords={selectedCoords}
            focusedPoiId={focusedPoiId}
            onSelectCoords={setSelectedCoords}
            onSelectPoi={handleFocusPoi}
          />
          <PoiList
            pois={filteredPois}
            totalCount={pois.length}
            isLoading={isLoading}
            isMutating={isMutating}
            error={error}
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            focusedPoiId={focusedPoiId}
            onSelectCategory={setSelectedCategory}
            onFocusPoi={handleFocusPoi}
            onEditPoi={handleEditPoi}
            onDeletePoi={handleDeletePoi}
            onRetry={reload}
          />
        </div>

        <div className="lg:sticky lg:top-5">
          <PoiForm
            coordinates={selectedCoords}
            editingPoi={editingPoi}
            isSubmitting={isMutating}
            onSubmit={handleSubmitForm}
            onCancelEdit={handleCancelEdit}
          />
        </div>
      </div>
    </div>
  );
}
