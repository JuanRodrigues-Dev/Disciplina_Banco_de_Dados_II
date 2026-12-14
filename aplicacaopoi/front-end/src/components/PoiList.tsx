'use client';

import { ArrowClockwise, MapPinLine, WarningCircle } from '@phosphor-icons/react';
import { PoiListItem } from '@/components/PoiListItem';
import { cn } from '@/lib/cn';
import { POI_CATEGORIES, type Poi, type PoiCategory } from '@/types/poi.types';

interface PoiListProps {
  pois: Poi[];
  totalCount: number;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  searchTerm: string;
  selectedCategory: PoiCategory | 'Todas';
  focusedPoiId: string | null;
  onSelectCategory: (category: PoiCategory | 'Todas') => void;
  onFocusPoi: (poi: Poi) => void;
  onEditPoi: (poi: Poi) => void;
  onDeletePoi: (poi: Poi) => void;
  onRetry: () => void;
}

const FILTER_OPTIONS: ReadonlyArray<PoiCategory | 'Todas'> = ['Todas', ...POI_CATEGORIES];

function PoiListSkeleton() {
  return (
    <ul className="flex flex-col gap-2.5" aria-busy="true" aria-label="Carregando pontos de interesse">
      {[1, 2, 3].map((item) => (
        <li key={item} className="rounded-xl border border-line bg-surface p-3.5 animate-pulse">
          <div className="flex items-center gap-2">
            <div className="h-4 w-36 rounded bg-line" />
            <div className="h-5 w-16 rounded-full bg-line" />
          </div>
          <div className="mt-2 h-3 w-3/4 rounded bg-line/70" />
          <div className="mt-2.5 h-3 w-28 rounded bg-line/60" />
        </li>
      ))}
    </ul>
  );
}

export function PoiList({
  pois,
  totalCount,
  isLoading,
  isMutating,
  error,
  searchTerm,
  selectedCategory,
  focusedPoiId,
  onSelectCategory,
  onFocusPoi,
  onEditPoi,
  onDeletePoi,
  onRetry,
}: PoiListProps) {
  return (
    <section
      aria-labelledby="poi-list-heading"
      className="rounded-xl border border-line bg-surface p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 id="poi-list-heading" className="text-lg font-semibold text-ink tracking-tight">
          Pontos cadastrados
        </h2>
        <span className="font-mono text-xs font-medium text-ink-muted bg-canvas border border-line rounded-full px-2.5 py-0.5">
          {pois.length} {pois.length === 1 ? 'ponto' : 'pontos'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4" role="tablist" aria-label="Filtrar por categoria">
        {FILTER_OPTIONS.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap',
                isActive
                  ? 'bg-brand text-white'
                  : 'bg-canvas text-ink-secondary border border-line hover:border-brand/40 hover:text-ink'
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <PoiListSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft p-4 text-center flex flex-col items-center gap-2.5"
        >
          <WarningCircle size={24} weight="duotone" className="text-danger" aria-hidden="true" />
          <p className="text-sm font-medium text-danger">{error}</p>
          <p className="text-xs text-ink-secondary max-w-[36ch]">
            Verifique se a API está rodando em <code className="font-mono">localhost:3000</code> e se o MongoDB está ativo.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-strong active:scale-[0.98] transition-all"
          >
            <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
            Tentar novamente
          </button>
        </div>
      ) : pois.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-surface-subtle p-6 text-center flex flex-col items-center gap-2">
          <MapPinLine size={28} weight="duotone" className="text-brand/70" aria-hidden="true" />
          <p className="text-sm font-semibold text-ink">
            {totalCount === 0 && !searchTerm
              ? 'Nenhum ponto cadastrado ainda'
              : 'Nenhum ponto encontrado com esse filtro'}
          </p>
          <p className="text-xs text-ink-muted max-w-[34ch] leading-relaxed">
            {totalCount === 0 && !searchTerm
              ? 'Clique em qualquer lugar no mapa ao lado e use o formulário para adicionar o primeiro ponto.'
              : 'Limpe a busca textual ou selecione outra categoria para visualizar os pontos disponíveis.'}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {pois.map((poi) => (
            <PoiListItem
              key={poi._id}
              poi={poi}
              isFocused={poi._id === focusedPoiId}
              isBusy={isMutating}
              onFocus={onFocusPoi}
              onEdit={onEditPoi}
              onDelete={onDeletePoi}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
