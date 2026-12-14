import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotFoundError } from '../errors/AppError.js';
import { createPoiService } from './poi.service.js';

function createMockRepository(initialItems = []) {
  const store = new Map(initialItems.map((item) => [item._id, { ...item }]));

  return {
    async findAll({ tipo } = {}) {
      const items = [...store.values()];
      return tipo ? items.filter((item) => item.tipo === tipo) : items;
    },
    async findById(id) {
      return store.get(id) ?? null;
    },
    async searchByText(text) {
      const normalized = text.toLowerCase();
      return [...store.values()].filter(
        (item) =>
          item.nome.toLowerCase().includes(normalized) ||
          (item.descricao || '').toLowerCase().includes(normalized)
      );
    },
    async create(data) {
      const created = { _id: '11111111-1111-4111-8111-111111111111', ...data };
      store.set(created._id, created);
      return created;
    },
    async updateById(id, data) {
      const existing = store.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...data };
      store.set(id, updated);
      return updated;
    },
    async deleteById(id) {
      return store.delete(id);
    },
  };
}

describe('poiService', () => {
  const samplePoi = {
    _id: '22222222-2222-4222-8222-222222222222',
    nome: 'Praça da Matriz',
    descricao: 'Centro histórico de Cajazeiras',
    tipo: 'Lazer',
    localizacao: { type: 'Point', coordinates: [-38.5559, -6.8863] },
  };

  it('lists all POIs and filters by category', async () => {
    const repo = createMockRepository([
      samplePoi,
      { ...samplePoi, _id: '33333333-3333-4333-8333-333333333333', nome: 'IFPB', tipo: 'Educação' },
    ]);
    const service = createPoiService(repo);

    const all = await service.listPois();
    assert.equal(all.length, 2);

    const onlyEdu = await service.listPois({ tipo: 'Educação' });
    assert.equal(onlyEdu.length, 1);
    assert.equal(onlyEdu[0].nome, 'IFPB');
  });

  it('throws NotFoundError when getting, updating or deleting a missing POI', async () => {
    const service = createPoiService(createMockRepository());
    const missingId = '44444444-4444-4444-8444-444444444444';

    await assert.rejects(() => service.getPoiById(missingId), NotFoundError);
    await assert.rejects(() => service.updatePoi(missingId, { nome: 'Novo' }), NotFoundError);
    await assert.rejects(() => service.deletePoi(missingId), NotFoundError);
  });

  it('creates, updates and deletes a POI cleanly', async () => {
    const service = createPoiService(createMockRepository());

    const created = await service.createPoi({
      nome: 'Hospital Regional',
      descricao: 'Atendimento de urgência',
      tipo: 'Saúde',
      localizacao: { type: 'Point', coordinates: [-38.56, -6.89] },
    });
    assert.equal(created.nome, 'Hospital Regional');

    const updated = await service.updatePoi(created._id, { nome: 'Hospital Regional de Cajazeiras' });
    assert.equal(updated.nome, 'Hospital Regional de Cajazeiras');

    const deleted = await service.deletePoi(created._id);
    assert.match(deleted.mensagem, /removido/i);
  });
});
