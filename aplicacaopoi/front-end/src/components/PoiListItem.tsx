'use client';

import { MapPin, PencilSimple, Trash } from '@phosphor-icons/react';
import { CategoryBadge } from '@/components/CategoryBadge';
import { cn } from '@/lib/cn';
import type { Poi } from '@/types/poi.types';

interface PoiListItemProps {
  poi: Poi;
  isFocused: boolean;
  isBusy: boolean;
  onFocus: (poi: Poi) => void;
  onEdit: (poi: Poi) => void;
  onDelete: (poi: Poi) => void;
}

export function PoiListItem({
  poi,
  isFocused,
  isBusy,
  onFocus,
  onEdit,
  onDelete,
}: PoiListItemProps) {
  const [lng, lat] = poi.localizacao.coordinates;

  return (
    <li className="@container">
      <article
        className={cn(
          'rounded-xl border p-3.5 transition-colors',
          isFocused
            ? 'border-brand bg-brand-soft/60'
            : 'border-line bg-surface hover:border-line-strong'
        )}
      >
        <div className="flex flex-col @sm:flex-row @sm:items-start @sm:justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onFocus(poi)}
                className="text-left text-sm font-semibold text-ink hover:text-brand transition-colors truncate max-w-full"
              >
                {poi.nome}
              </button>
              <CategoryBadge category={poi.tipo} />
            </div>

            {poi.descricao && (
              <p className="mt-1 text-xs text-ink-secondary line-clamp-2 leading-relaxed">
                {poi.descricao}
              </p>
            )}

            <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
              <MapPin size={12} weight="fill" className="text-brand/70" aria-hidden="true" />
              {lat.toFixed(4)}, {lng.toFixed(4)}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(poi)}
              disabled={isBusy}
              aria-label={`Editar ${poi.nome}`}
              className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:border-brand hover:text-brand active:scale-[0.98] disabled:opacity-50 transition-all"
            >
              <PencilSimple size={14} weight="bold" aria-hidden="true" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(poi)}
              disabled={isBusy}
              aria-label={`Remover ${poi.nome}`}
              className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-surface p-1.5 text-ink-secondary hover:border-danger hover:bg-danger-soft hover:text-danger active:scale-[0.98] disabled:opacity-50 transition-all"
            >
              <Trash size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
