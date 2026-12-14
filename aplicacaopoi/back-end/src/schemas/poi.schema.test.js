import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createPoiSchema, poiIdParamSchema, updatePoiSchema } from './poi.schema.js';

describe('poi.schema', () => {
  it('accepts a valid GeoJSON POI payload', () => {
    const result = createPoiSchema.safeParse({
      nome: 'IFPB Cajazeiras',
      descricao: 'Campus Cajazeiras',
      tipo: 'Educação',
      localizacao: {
        type: 'Point',
        coordinates: [-38.545, -6.889],
      },
    });

    assert.equal(result.success, true);
  });

  it('rejects out-of-range coordinates and invalid categories', () => {
    const result = createPoiSchema.safeParse({
      nome: 'A',
      tipo: 'Comércio',
      localizacao: {
        type: 'Point',
        coordinates: [250, -95],
      },
    });

    assert.equal(result.success, false);
  });

  it('rejects empty update payloads', () => {
    const result = updatePoiSchema.safeParse({});
    assert.equal(result.success, false);
  });

  it('validates UUID route params', () => {
    assert.equal(
      poiIdParamSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' }).success,
      true
    );
    assert.equal(poiIdParamSchema.safeParse({ id: 'invalid-id' }).success, false);
  });
});
