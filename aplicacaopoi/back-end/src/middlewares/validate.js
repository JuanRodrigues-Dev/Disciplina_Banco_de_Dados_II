import { ValidationError } from '../errors/AppError.js';

export function validate({ body, params, query } = {}) {
  return (req, _res, next) => {
    try {
      if (params) {
        const result = params.safeParse(req.params);
        if (!result.success) {
          throw new ValidationError('Parâmetros de rota inválidos', result.error.flatten().fieldErrors);
        }
        req.params = result.data;
      }

      if (query) {
        const result = query.safeParse(req.query);
        if (!result.success) {
          throw new ValidationError('Parâmetros de consulta inválidos', result.error.flatten().fieldErrors);
        }
        req.query = result.data;
      }

      if (body) {
        const result = body.safeParse(req.body);
        if (!result.success) {
          throw new ValidationError('Dados do corpo inválidos', result.error.flatten().fieldErrors);
        }
        req.body = result.data;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
