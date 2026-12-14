import { z } from 'zod';
import { POI_CATEGORIES } from '@/types/poi.types';

export const poiFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'Informe pelo menos 2 caracteres para o nome.')
    .max(120, 'O nome pode ter no máximo 120 caracteres.'),
  descricao: z
    .string()
    .trim()
    .max(500, 'A descrição pode ter no máximo 500 caracteres.'),
  tipo: z.enum(POI_CATEGORIES, {
    errorMap: () => ({ message: 'Selecione uma categoria válida.' }),
  }),
});

export type PoiFormValues = z.infer<typeof poiFormSchema>;
