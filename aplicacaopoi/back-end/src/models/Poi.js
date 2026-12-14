import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

export const POI_CATEGORIES = ['Educação', 'Lazer', 'Saúde', 'Trabalho'];

const PoiSchema = new mongoose.Schema(
  {
    _id: {
      type: 'UUID',
      default: () => randomUUID(),
      required: true,
    },
    nome: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    descricao: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    tipo: {
      type: String,
      required: true,
      enum: POI_CATEGORIES,
    },
    localizacao: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coords) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: 'Coordenadas devem ser [longitude, latitude] válidas',
        },
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

PoiSchema.index({ localizacao: '2dsphere' });
PoiSchema.index(
  { nome: 'text', descricao: 'text' },
  { default_language: 'pt', weights: { nome: 2, descricao: 1 } }
);

const Poi = mongoose.models.Poi || mongoose.model('Poi', PoiSchema);

export default Poi;
