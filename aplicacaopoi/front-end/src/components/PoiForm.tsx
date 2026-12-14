'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FloppyDisk, MapPin, X } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/cn';
import { type PoiFormValues, poiFormSchema } from '@/schemas/poi.schema';
import { type Coordinates, POI_CATEGORIES, type Poi } from '@/types/poi.types';

interface PoiFormProps {
  coordinates: Coordinates;
  editingPoi: Poi | null;
  isSubmitting: boolean;
  onSubmit: (values: PoiFormValues) => Promise<void>;
  onCancelEdit: () => void;
}

export function PoiForm({
  coordinates,
  editingPoi,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: PoiFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PoiFormValues>({
    resolver: zodResolver(poiFormSchema),
    defaultValues: {
      nome: '',
      descricao: '',
      tipo: 'Lazer',
    },
  });

  useEffect(() => {
    if (editingPoi) {
      reset({
        nome: editingPoi.nome,
        descricao: editingPoi.descricao || '',
        tipo: editingPoi.tipo,
      });
    } else {
      reset({
        nome: '',
        descricao: '',
        tipo: 'Lazer',
      });
    }
  }, [editingPoi, reset]);

  async function handleFormSubmit(values: PoiFormValues) {
    await onSubmit(values);
    if (!editingPoi) {
      reset({
        nome: '',
        descricao: '',
        tipo: values.tipo,
      });
    }
  }

  return (
    <section
      aria-labelledby="poi-form-heading"
      className="rounded-xl border border-line bg-surface p-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 id="poi-form-heading" className="text-lg font-semibold text-ink tracking-tight">
            {editingPoi ? 'Editar ponto' : 'Novo ponto'}
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            {editingPoi
              ? 'Atualize os dados ou mova o marcador no mapa.'
              : 'Posicione o marcador no mapa e preencha os dados.'}
          </p>
        </div>

        {editingPoi && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancelar edição"
            className="inline-flex items-center gap-1 rounded-lg border border-line-strong px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-canvas active:scale-[0.98] transition-all"
          >
            <X size={13} weight="bold" />
            Cancelar
          </button>
        )}
      </div>

      <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-subtle px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
          <MapPin size={14} weight="duotone" className="text-brand" aria-hidden="true" />
          Coordenadas
        </span>
        <span className="font-mono text-ink font-medium">
          {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
        </span>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="campo-nome" className="text-xs font-semibold text-ink-secondary">
            Nome do ponto
          </label>
          <input
            id="campo-nome"
            type="text"
            placeholder="Ex.: Praça da Matriz"
            aria-invalid={Boolean(errors.nome)}
            aria-describedby={errors.nome ? 'erro-nome' : undefined}
            {...register('nome')}
            className={cn(
              'w-full h-11 rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand',
              errors.nome ? 'border-danger' : 'border-line-strong'
            )}
          />
          {errors.nome && (
            <p id="erro-nome" role="alert" className="text-xs font-medium text-danger">
              {errors.nome.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="campo-descricao" className="text-xs font-semibold text-ink-secondary">
            Descrição <span className="font-normal text-ink-muted">(opcional)</span>
          </label>
          <textarea
            id="campo-descricao"
            rows={2}
            placeholder="Uma breve descrição sobre o local"
            aria-invalid={Boolean(errors.descricao)}
            aria-describedby={errors.descricao ? 'erro-descricao' : undefined}
            {...register('descricao')}
            className={cn(
              'w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted resize-none transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand',
              errors.descricao ? 'border-danger' : 'border-line-strong'
            )}
          />
          {errors.descricao && (
            <p id="erro-descricao" role="alert" className="text-xs font-medium text-danger">
              {errors.descricao.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="campo-tipo" className="text-xs font-semibold text-ink-secondary">
            Categoria
          </label>
          <select
            id="campo-tipo"
            aria-invalid={Boolean(errors.tipo)}
            aria-describedby={errors.tipo ? 'erro-tipo' : undefined}
            {...register('tipo')}
            className={cn(
              'w-full h-11 rounded-lg border bg-surface px-3 text-sm text-ink transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand',
              errors.tipo ? 'border-danger' : 'border-line-strong'
            )}
          >
            {POI_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.tipo && (
            <p id="erro-tipo" role="alert" className="text-xs font-medium text-danger">
              {errors.tipo.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex items-center justify-center gap-2 w-full h-11 rounded-lg bg-accent text-brand-strong text-sm font-bold hover:bg-accent-strong active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap"
        >
          <FloppyDisk size={17} weight="bold" aria-hidden="true" />
          {isSubmitting
            ? 'Salvando...'
            : editingPoi
              ? 'Atualizar ponto'
              : 'Salvar ponto'}
        </button>
      </form>
    </section>
  );
}
