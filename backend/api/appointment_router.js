import express from 'express';
import dependencies from '../dependencies.js';
import checkAuthorizationTokenMiddleware from '../middlewares/check_autorization_middleware.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';

const router = express.Router();
const { appointmentService } = dependencies;

// 1. POST /appointments - Crear turno (Cliente, Barbero o Admin)
const createAppointment = async (req, res, next) => {
    try {
        const newAppointment = await appointmentService.scheduleAppointment(req.body, req.session);
        res.status(201).json({
            message: 'Turno creado exitosamente',
            appointment: newAppointment
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 2. GET /appointments/stats - Estadísticas y métricas para el Admin (Dashboard)
const getStats = async (req, res, next) => {
    try {
        const stats = await appointmentService.getDashboardStats();
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
};

// 3. GET /appointments - Ver turnos (Filtrado automáticamente por rol y parámetros opcionales)
const getAppointments = async (req, res, next) => {
    try {
        const appointments = await appointmentService.getAllAppointments(req.session, req.query);
        res.status(200).json(appointments);
    } catch (error) {
        next(error);
    }
};

// 4. GET /appointments/:id - Ver detalle de un turno
const getAppointmentById = async (req, res, next) => {
    try {
        const appointment = await appointmentService.getAppointmentById(req.params.id);
        if (!appointment) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        res.status(200).json(appointment);
    } catch (error) {
        next(error);
    }
};

// 5. PATCH /appointments/:id/status - Cambiar estado (pending, confirmed, completed, cancelled)
const updateAppointmentStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updated = await appointmentService.changeStatus(id, status, req.session);
        if (!updated) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        res.status(200).json({
            message: 'Estado del turno actualizado correctamente',
            appointment: updated
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 6. PATCH /appointments/:id/notes - Ficha de corte / notas del barbero
const updateAppointmentNotes = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;

        const updated = await appointmentService.updateNotes(id, notes, req.session);
        if (!updated) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        res.status(200).json({
            message: 'Notas del turno actualizadas correctamente',
            appointment: updated
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 7. POST /appointments/:id/rating - Calificación del cliente (1 a 5 estrellas y comentario)
const rateAppointment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updated = await appointmentService.rateAppointment(id, req.body, req.session);
        if (!updated) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        res.status(200).json({
            message: 'Calificación registrada exitosamente. ¡Gracias por tu opinión!',
            appointment: updated
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 8. DELETE /appointments/:id - Eliminar turno (Solo Admin)
const deleteAppointment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedAppointment = await appointmentService.deleteAppointment(id);

        if (!deletedAppointment) {
            return res.status(404).json({ error: 'El turno no existe o no fue encontrado' });
        }
        res.status(200).json({ 
            message: 'Turno eliminado correctamente',
            id: deletedAppointment._id
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Definición de Rutas con Middlewares
router.use(checkAuthorizationTokenMiddleware); // Todas las rutas de turnos requieren sesión activa

// Estadísticas del dashboard (Solo Admin)
router.get('/stats', checkRoleMiddleware(['admin']), getStats);

// Crear turno (Cualquier usuario autenticado)
router.post('/', checkRoleMiddleware(['admin', 'barber', 'client', 'user']), createAppointment);

// Listar turnos (Cualquier rol, filtrado según contexto)
router.get('/', checkRoleMiddleware(['admin', 'barber', 'client', 'user']), getAppointments);

// Detalle de un turno
router.get('/:id', checkRoleMiddleware(['admin', 'barber', 'client', 'user']), getAppointmentById);

// Actualizar estado (Reglas internas por rol en service)
router.patch('/:id/status', checkRoleMiddleware(['admin', 'barber', 'client', 'user']), updateAppointmentStatus);

// Actualizar notas de corte (Barbero o Admin)
router.patch('/:id/notes', checkRoleMiddleware(['admin', 'barber']), updateAppointmentNotes);

// Calificar turno completado (Cliente)
router.post('/:id/rating', checkRoleMiddleware(['client', 'user']), rateAppointment);

// Eliminar turno (Solo Admin)
router.delete('/:id', checkRoleMiddleware(['admin']), deleteAppointment);

export default router;