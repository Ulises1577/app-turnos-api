import express from 'express';
import dependencies from '../dependencies.js';
import checkAuthorizationTokenMiddleware from '../middlewares/check_autorization_middleware.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';

const serviceRouter = express.Router();
const { serviceService } = dependencies;

// GET /services (disponible para cualquier usuario autenticado: client, barber, admin)
serviceRouter.get('/', checkAuthorizationTokenMiddleware, async (req, res, next) => {
    try {
        const services = await serviceService.getAllServices(true);
        res.status(200).json(services);
    } catch (error) {
        next(error);
    }
});

// GET /services/all (incluye inactivos, solo admin)
serviceRouter.get('/all', checkAuthorizationTokenMiddleware, checkRoleMiddleware(['admin']), async (req, res, next) => {
    try {
        const services = await serviceService.getAllServices(false);
        res.status(200).json(services);
    } catch (error) {
        next(error);
    }
});

// POST /services (solo admin)
serviceRouter.post('/', checkAuthorizationTokenMiddleware, checkRoleMiddleware(['admin']), async (req, res, next) => {
    try {
        const newService = await serviceService.createService(req.body);
        res.status(201).json({
            message: 'Servicio creado exitosamente',
            service: newService
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// PATCH /services/:id (solo admin)
serviceRouter.patch('/:id', checkAuthorizationTokenMiddleware, checkRoleMiddleware(['admin']), async (req, res, next) => {
    try {
        const updatedService = await serviceService.updateService(req.params.id, req.body);
        if (!updatedService) {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        res.status(200).json({
            message: 'Servicio actualizado exitosamente',
            service: updatedService
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE /services/:id (solo admin)
serviceRouter.delete('/:id', checkAuthorizationTokenMiddleware, checkRoleMiddleware(['admin']), async (req, res, next) => {
    try {
        const deletedService = await serviceService.deleteService(req.params.id);
        if (!deletedService) {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        res.status(200).json({ message: 'Servicio eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default serviceRouter;
