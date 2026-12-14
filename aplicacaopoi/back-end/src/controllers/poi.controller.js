import { poiService } from '../services/poi.service.js';

export async function getPois(req, res) {
  const tipo = typeof req.query.tipo === 'string' && req.query.tipo.trim() ? req.query.tipo.trim() : undefined;
  const pois = await poiService.listPois({ tipo });
  res.status(200).json(pois);
}

export async function getPoiById(req, res) {
  const poi = await poiService.getPoiById(req.params.id);
  res.status(200).json(poi);
}

export async function getPoiByText(req, res) {
  const pois = await poiService.searchPoisByText(req.params.text);
  res.status(200).json(pois);
}

export async function createPoi(req, res) {
  const poi = await poiService.createPoi(req.body);
  res.status(201).json(poi);
}

export async function updatePoi(req, res) {
  const poi = await poiService.updatePoi(req.params.id, req.body);
  res.status(200).json(poi);
}

export async function deletePoi(req, res) {
  const result = await poiService.deletePoi(req.params.id);
  res.status(200).json(result);
}
