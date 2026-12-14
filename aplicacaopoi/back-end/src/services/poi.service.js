import { NotFoundError } from '../errors/AppError.js';
import { poiRepository as defaultRepository } from '../repositories/poi.repository.js';

export function createPoiService(repository = defaultRepository) {
  return {
    async listPois(filters = {}) {
      return repository.findAll(filters);
    },

    async getPoiById(id) {
      const poi = await repository.findById(id);
      if (!poi) {
        throw new NotFoundError('Ponto de interesse não encontrado');
      }
      return poi;
    },

    async searchPoisByText(text) {
      return repository.searchByText(text);
    },

    async createPoi(payload) {
      return repository.create(payload);
    },

    async updatePoi(id, payload) {
      const updated = await repository.updateById(id, payload);
      if (!updated) {
        throw new NotFoundError('Ponto de interesse não encontrado');
      }
      return updated;
    },

    async deletePoi(id) {
      const deleted = await repository.deleteById(id);
      if (!deleted) {
        throw new NotFoundError('Ponto de interesse não encontrado');
      }
      return { mensagem: 'Ponto de interesse removido com sucesso' };
    },
  };
}

export const poiService = createPoiService();
