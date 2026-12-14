import Poi from '../models/Poi.js';

export const poiRepository = {
  async findAll({ tipo } = {}) {
    const filter = tipo ? { tipo } : {};
    return Poi.find(filter).sort({ createdAt: -1 }).lean();
  },

  async findById(id) {
    return Poi.findById(id).lean();
  },

  async searchByText(text) {
    return Poi.find({ $text: { $search: text } }, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .lean();
  },

  async create(data) {
    const created = await Poi.create(data);
    return created.toObject();
  },

  async updateById(id, data) {
    return Poi.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
  },

  async deleteById(id) {
    const result = await Poi.deleteOne({ _id: id });
    return result.deletedCount > 0;
  },
};
