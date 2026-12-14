import { z } from 'zod';
import { POI_CATEGORIES } from '../models/Poi.js';

const coordinatesSchema = z
  .tuple([
    z.number().min(-180, 'Longitude mínima é -180').max(180, 'Longitude máxima é 180'),
    z.number().min(-90, 'Latitude mínima é -90').max(90, 'Latitude máxima é 90'),
  ]);

const localizacaoSchema = z.object({
  type: z.literal('Point', {
    errorMap: () => ({ message: 'Tipo de geometria deve ser Point' }),
  }),
  coordinates: coordinatesSchema,
});

export const createPoiSchema = z.object({
  nome: z
    .string({ required_error: 'Nome é obrigatório' })
    .trim()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(120, 'Nome deve ter no máximo 120 caracteres'),
  descricao: z
    .string()
    .trim()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional()
    .default(''),
  tipo: z.enum(POI_CATEGORIES, {
    errorMap: () => ({ message: `Categoria deve ser uma de: ${POI_CATEGORIES.join(', ')}` }),
  }),
  localizacao: localizacaoSchema,
});

export const updatePoiSchema = createPoiSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização',
  });

export const poiIdParamSchema = z.object({
  id: z.string().uuid('ID do ponto deve ser um UUID válido'),
});

export const poiTextParamSchema = z.object({
  text: z.string().trim().min(1, 'Termo de busca não pode ser vazio').max(100),
});
