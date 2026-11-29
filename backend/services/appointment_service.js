export class AppointmentService {
    constructor(appointmentModel, userModel) {
        this.appointmentModel = appointmentModel;
        this.userModel = userModel;
    }

    async scheduleAppointment(data, userSession = {}) {
        const appointmentDate = new Date(data.date);
        if (isNaN(appointmentDate.getTime())) {
            throw new Error('La fecha del turno es inválida.');
        }

        if (appointmentDate < new Date()) {
            throw new Error('No se puede programar una cita en una fecha u hora pasada.');
        }

        // Si el usuario es un cliente autenticado, asociamos su usuario
        if (userSession.role === 'client') {
            data.clientUsername = userSession.username;
        }

        // Si se especificó un barbero por username o ID, completamos sus datos
        if (data.barberUsername && this.userModel) {
            const barber = await this.userModel.findOne({ username: data.barberUsername });
            if (barber) {
                data.barberId = barber._id;
                data.barberName = barber.displayName || barber.username;
            }
        }

        // Validación de solapamiento para el barbero
        if (data.barberUsername) {
            const duration = data.durationMinutes ? Number(data.durationMinutes) : 45;
            const startTime = new Date(appointmentDate.getTime() - (duration - 1) * 60 * 1000);
            const endTime = new Date(appointmentDate.getTime() + (duration - 1) * 60 * 1000);

            const collision = await this.appointmentModel.findOne({
                barberUsername: data.barberUsername,
                status: { $in: ['pending', 'confirmed'] },
                date: { $gte: startTime, $lte: endTime }
            });

            if (collision) {
                throw new Error('El profesional ya tiene un turno reservado en ese rango de horario.');
            }
        }

        const appointment = new this.appointmentModel(data);
        return await appointment.save();
    }

    async getAllAppointments(userSession = {}, filters = {}) {
        const query = {};

        // Filtro por rol
        if (userSession.role === 'barber') {
            query.barberUsername = userSession.username;
        } else if (userSession.role === 'client') {
            query.clientUsername = userSession.username;
        }

        // Filtros adicionales opcionales
        if (filters.status) {
            query.status = filters.status;
        }
        if (filters.barberUsername && userSession.role === 'admin') {
            query.barberUsername = filters.barberUsername;
        }
        if (filters.date) {
            const dayStart = new Date(filters.date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(filters.date);
            dayEnd.setHours(23, 59, 59, 999);
            query.date = { $gte: dayStart, $lte: dayEnd };
        }

        return await this.appointmentModel.find(query).sort({ date: 1 });
    }

    async getAppointmentById(id) {
        return await this.appointmentModel.findById(id);
    }

    async changeStatus(id, status, userSession = {}) {
        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            throw new Error(`El estado "${status}" no es válido. Opciones permitidas: ${validStatuses.join(', ')}`);
        }

        const appointment = await this.appointmentModel.findById(id);
        if (!appointment) {
            return null;
        }

        // Permisos según el rol
        if (userSession.role === 'client') {
            // El cliente solo puede cancelar su propio turno
            if (appointment.clientUsername !== userSession.username) {
                throw new Error('No tienes permiso para modificar este turno.');
            }
            if (status !== 'cancelled') {
                throw new Error('Como cliente únicamente puedes cancelar tu turno.');
            }
        } else if (userSession.role === 'barber') {
            // El barbero puede gestionar los turnos asignados a él
            if (appointment.barberUsername && appointment.barberUsername !== userSession.username) {
                throw new Error('No tienes permiso para modificar turnos de otro profesional.');
            }
        }

        appointment.status = status;
        return await appointment.save();
    }

    async updateNotes(id, notes, userSession = {}) {
        const appointment = await this.appointmentModel.findById(id);
        if (!appointment) return null;

        if (userSession.role === 'barber' && appointment.barberUsername !== userSession.username) {
            throw new Error('No tienes permiso para agregar notas en turnos de otro profesional.');
        }

        appointment.notes = notes;
        return await appointment.save();
    }

    async rateAppointment(id, ratingData, userSession = {}) {
        const appointment = await this.appointmentModel.findById(id);
        if (!appointment) return null;

        if (appointment.clientUsername && appointment.clientUsername !== userSession.username) {
            throw new Error('Solo el cliente que reservó este turno puede calificarlo.');
        }

        if (appointment.status !== 'completed') {
            throw new Error('Solo se pueden calificar turnos que hayan sido completados.');
        }

        const stars = Number(ratingData.stars);
        if (!stars || stars < 1 || stars > 5) {
            throw new Error('La puntuación debe ser un número entero entre 1 y 5.');
        }

        appointment.rating = {
            stars,
            comment: ratingData.comment || '',
            createdAt: new Date()
        };

        return await appointment.save();
    }

    async deleteAppointment(id) {
        return await this.appointmentModel.findByIdAndDelete(id);
    }

    async getDashboardStats() {
        const allAppointments = await this.appointmentModel.find();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAppointments = allAppointments.filter(app => {
            const d = new Date(app.date);
            return d >= today && d < tomorrow;
        });

        const completed = allAppointments.filter(app => app.status === 'completed');
        const totalEarnings = completed.reduce((acc, curr) => acc + (curr.price || 0), 0);

        // Calificaciones
        const rated = allAppointments.filter(app => app.rating && app.rating.stars);
        const avgRating = rated.length > 0 
            ? (rated.reduce((acc, curr) => acc + curr.rating.stars, 0) / rated.length).toFixed(1)
            : null;

        // Conteo por estado
        const statusCounts = {
            pending: allAppointments.filter(a => a.status === 'pending').length,
            confirmed: allAppointments.filter(a => a.status === 'confirmed').length,
            completed: completed.length,
            cancelled: allAppointments.filter(a => a.status === 'cancelled').length
        };

        // Turnos por barbero
        const barberStats = {};
        for (const app of allAppointments) {
            const barberKey = app.barberName || app.barberUsername || 'Sin Asignar';
            if (!barberStats[barberKey]) {
                barberStats[barberKey] = { total: 0, completed: 0, earnings: 0 };
            }
            barberStats[barberKey].total++;
            if (app.status === 'completed') {
                barberStats[barberKey].completed++;
                barberStats[barberKey].earnings += (app.price || 0);
            }
        }

        return {
            totalAppointments: allAppointments.length,
            todayAppointmentsCount: todayAppointments.length,
            totalEarnings,
            avgRating,
            totalReviews: rated.length,
            statusCounts,
            barberStats
        };
    }
}

export default AppointmentService;