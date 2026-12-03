import { Router } from 'express';

export function createProductRouter({ productService, checkAuthorization, checkRole }) {
  const router = Router();

  const handleError = (error, res, next) => {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  };

  // Lectura pública para la tienda y landing page
  router.get('/', async (req, res, next) => {
    try {
      const { category, search, includeInactive } = req.query;
      const products = await productService.getAll({
        category,
        search,
        includeInactive: includeInactive === 'true',
      });
      res.json(products);
    } catch (error) {
      handleError(error, res, next);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const product = await productService.getById(req.params.id);
      res.json(product);
    } catch (error) {
      handleError(error, res, next);
    }
  });

  // Escritura restringida a rol 'admin'
  router.post(
    '/',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        const created = await productService.create(req.body);
        res.status(201).json(created);
      } catch (error) {
        handleError(error, res, next);
      }
    }
  );

  router.put(
    '/:id',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        const updated = await productService.update(req.params.id, req.body);
        res.json(updated);
      } catch (error) {
        handleError(error, res, next);
      }
    }
  );

  router.delete(
    '/:id',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        await productService.delete(req.params.id);
        res.json({ message: 'Herramienta eliminada correctamente' });
      } catch (error) {
        handleError(error, res, next);
      }
    }
  );

  return router;
}