import express from 'express';
import {
  createPoi,
  deletePoi,
  getPoiById,
  getPoiByText,
  getPois,
  updatePoi,
} from '../controllers/poi.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  createPoiSchema,
  poiIdParamSchema,
  poiTextParamSchema,
  updatePoiSchema,
} from '../schemas/poi.schema.js';

const poiRouter = express.Router();

poiRouter.get('/', getPois);
poiRouter.get('/text/:text', validate({ params: poiTextParamSchema }), getPoiByText);
poiRouter.get('/:id', validate({ params: poiIdParamSchema }), getPoiById);
poiRouter.post('/', validate({ body: createPoiSchema }), createPoi);
poiRouter.patch('/:id', validate({ params: poiIdParamSchema, body: updatePoiSchema }), updatePoi);
poiRouter.delete('/:id', validate({ params: poiIdParamSchema }), deletePoi);

export default poiRouter;
