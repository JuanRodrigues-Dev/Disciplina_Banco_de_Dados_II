'use client';

import { Briefcase, FirstAidKit, GraduationCap, Tree } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import type { PoiCategory } from '@/types/poi.types';

interface CategoryBadgeProps {
  category: PoiCategory;
  className?: string;
}

const CATEGORY_STYLES: Record<PoiCategory, { bg: string; text: string; border: string }> = {
  Educação: {
    bg: 'bg-sky-50',
    text: 'text-sky-900',
    border: 'border-sky-200',
  },
  Lazer: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-900',
    border: 'border-emerald-200',
  },
  Saúde: {
    bg: 'bg-rose-50',
    text: 'text-rose-900',
    border: 'border-rose-200',
  },
  Trabalho: {
    bg: 'bg-amber-50',
    text: 'text-amber-900',
    border: 'border-amber-200',
  },
};

export function CategoryIcon({ category, size = 14 }: { category: PoiCategory; size?: number }) {
  switch (category) {
    case 'Educação':
      return <GraduationCap size={size} weight="duotone" aria-hidden="true" />;
    case 'Lazer':
      return <Tree size={size} weight="duotone" aria-hidden="true" />;
    case 'Saúde':
      return <FirstAidKit size={size} weight="duotone" aria-hidden="true" />;
    case 'Trabalho':
      return <Briefcase size={size} weight="duotone" aria-hidden="true" />;
  }
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const style = CATEGORY_STYLES[category];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        style.bg,
        style.text,
        style.border,
        className
      )}
    >
      <CategoryIcon category={category} size={13} />
      {category}
    </span>
  );
}
