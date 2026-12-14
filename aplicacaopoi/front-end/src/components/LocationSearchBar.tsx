'use client';

import { MagnifyingGlass, MapTrifold, X } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { cn } from '@/lib/cn';

interface LocationSearchBarProps {
  onGeocodeSearch: (query: string) => Promise<void>;
  isGeocoding: boolean;
  geocodeError: string | null;
  onClearGeocodeError: () => void;
  poiSearchTerm: string;
  onPoiSearchChange: (term: string) => void;
}

export function LocationSearchBar({
  onGeocodeSearch,
  isGeocoding,
  geocodeError,
  onClearGeocodeError,
  poiSearchTerm,
  onPoiSearchChange,
}: LocationSearchBarProps) {
  const [addressQuery, setAddressQuery] = useState('');
  const [poiInput, setPoiInput] = useState(poiSearchTerm);

  async function handleGeocodeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onGeocodeSearch(addressQuery);
  }

  function handlePoiSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onPoiSearchChange(poiInput.trim());
  }

  function handleClearPoiSearch() {
    setPoiInput('');
    onPoiSearchChange('');
  }

  return (
    <section
      aria-label="Buscas no mapa e nos pontos cadastrados"
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form onSubmit={handleGeocodeSubmit} className="flex flex-col gap-1.5" noValidate>
          <label htmlFor="local-buscar" className="text-xs font-semibold text-ink-secondary">
            Ir para endereço no mapa (OpenStreetMap)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <MapTrifold
                size={16}
                weight="duotone"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="local-buscar"
                type="search"
                value={addressQuery}
                onChange={(e) => {
                  setAddressQuery(e.target.value);
                  if (geocodeError) onClearGeocodeError();
                }}
                placeholder="Ex.: Praça da Matriz, Cajazeiras"
                className={cn(
                  'w-full h-11 rounded-lg border bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors',
                  'focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand',
                  geocodeError ? 'border-danger' : 'border-line-strong'
                )}
              />
            </div>
            <button
              type="submit"
              disabled={isGeocoding}
              className="h-11 px-4 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-strong active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
            >
              {isGeocoding ? 'Buscando...' : 'Localizar'}
            </button>
          </div>
          {geocodeError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {geocodeError}
            </p>
          )}
        </form>

        <form onSubmit={handlePoiSearchSubmit} className="flex flex-col gap-1.5" noValidate>
          <label htmlFor="poi-buscar" className="text-xs font-semibold text-ink-secondary">
            Buscar pontos cadastrados (índice textual MongoDB)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <MagnifyingGlass
                size={16}
                weight="bold"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="poi-buscar"
                type="text"
                value={poiInput}
                onChange={(e) => setPoiInput(e.target.value)}
                placeholder="Buscar por nome ou descrição..."
                className="w-full h-11 rounded-lg border border-line-strong bg-surface pl-9 pr-9 text-sm text-ink placeholder:text-ink-muted transition-colors focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
              />
              {(poiInput || poiSearchTerm) && (
                <button
                  type="button"
                  onClick={handleClearPoiSearch}
                  aria-label="Limpar busca de pontos"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
                >
                  <X size={14} weight="bold" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-11 px-4 rounded-lg border border-brand bg-brand-soft text-brand-strong text-sm font-semibold hover:bg-brand hover:text-white active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              Filtrar
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
