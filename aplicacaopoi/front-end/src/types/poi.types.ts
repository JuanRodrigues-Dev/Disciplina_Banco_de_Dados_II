export const POI_CATEGORIES = ['Educação', 'Lazer', 'Saúde', 'Trabalho'] as const;

export type PoiCategory = (typeof POI_CATEGORIES)[number];

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Poi {
  _id: string;
  nome: string;
  descricao?: string;
  tipo: PoiCategory;
  localizacao: GeoPoint;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePoiPayload {
  nome: string;
  descricao: string;
  tipo: PoiCategory;
  localizacao: GeoPoint;
}

export type UpdatePoiPayload = Partial<CreatePoiPayload>;

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}
