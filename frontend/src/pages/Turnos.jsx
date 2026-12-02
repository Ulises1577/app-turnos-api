import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';

const statusConfig = {
    pending: {
        label: 'Pendiente',
        className: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
    },
    confirmed: {
        label: 'Confirmado',
        className: 'bg-sky-500/15 text-sky-400 border-sky-500/40',
    },
    completed: {
        label: 'Completado',
        className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
    },
    cancelled: {
        label: 'Cancelado',
        className: 'bg-red-500/15 text-red-400 border-red-500/40',
    },
};

export default function Turnos() {
    const { getJson, postJson, patchJson, deleteJson, currentUser } = useApi();

    const [appointments, setAppointments] = useState([]);
    const [services, setServices] = useState([]);
    const [barbers, setBarbers] = useState([]);

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Formulario de reserva
    const [formData, setFormData] = useState({
        service: '',
        price: 0,
        durationMinutes: 45,
        barberUsername: '',
        date: '',
        clientName: '',
        clientEmail: '',
        clientPhone: '',
    });

    // Estados para edición inline de notas y calificación
    const [editingNotesId, setEditingNotesId] = useState(null);
    const [notesText, setNotesText] = useState('');

    const [ratingId, setRatingId] = useState(null);
    const [ratingStars, setRatingStars] = useState(5);
    const [ratingComment, setRatingComment] = useState('');

    const fetchAllData = useCallback(async () => {
        if (!currentUser) return;
        setLoading(true);
        setErrorMsg('');
        try {
            const [appsData, servData, barbData] = await Promise.all([
                getJson('/appointments'),
                getJson('/services'),
                getJson('/users/barbers'),
            ]);
            setAppointments(appsData || []);
            setServices(servData || []);
            setBarbers(barbData || []);

            // Precargar servicio y barbero por defecto si aún no hay selección
            setFormData((prev) => ({
                ...prev,
                ...(servData?.length > 0 && !prev.service
                    ? {
                          service: servData[0].name,
                          price: servData[0].price,
                          durationMinutes: servData[0].durationMinutes || 45,
                      }
                    : {}),
                ...(barbData?.length > 0 && !prev.barberUsername
                    ? { barberUsername: barbData[0].username }
                    : {}),
            }));
        } catch (err) {
            setErrorMsg(err.message || 'Error al cargar datos');
        } finally {
            setLoading(false);
        }
    }, [currentUser, getJson]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Manejar cambio de servicio en el formulario para actualizar precio automático
    function handleServiceChange(serviceName) {
        const found = services.find((s) => s.name === serviceName);
        setFormData((prev) => ({
            ...prev,
            service: serviceName,
            price: found ? found.price : 0,
            durationMinutes: found ? found.durationMinutes : 45,
        }));
    }

    // Crear turno
    async function handleCreateAppointment(e) {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!formData.date) {
            setErrorMsg('Por favor seleccioná una fecha y horario para el turno.');
            return;
        }

        try {
            const payload = {
                ...formData,
                clientName:
                    currentUser.role === 'client'
                        ? currentUser.displayName || currentUser.username
                        : formData.clientName,
                clientEmail:
                    currentUser.role === 'client'
                        ? currentUser.email || `${currentUser.username}@correo.com`
                        : formData.clientEmail,
                clientPhone: formData.clientPhone || '',
            };

            await postJson('/appointments', payload);
            setSuccessMsg('Turno agendado con éxito.');
            setFormData((prev) => ({ ...prev, date: '' }));
            fetchAllData();
        } catch (err) {
            setErrorMsg(err.message || 'Error al agendar el turno');
        }
    }

    // Cambiar estado de turno
    async function handleStatusChange(id, newStatus) {
        setErrorMsg('');
        setSuccessMsg('');
        try {
            await patchJson(`/appointments/${id}/status`, { status: newStatus });
            const statusLabel = statusConfig[newStatus]?.label || newStatus;
            setSuccessMsg(`Estado actualizado a: ${statusLabel}.`);
            fetchAllData();
        } catch (err) {
            setErrorMsg(err.message || 'Error al cambiar estado');
        }
    }

    // Guardar notas del corte
    async function handleSaveNotes(id) {
        try {
            await patchJson(`/appointments/${id}/notes`, { notes: notesText });
            setSuccessMsg('Ficha técnica / notas guardadas.');
            setEditingNotesId(null);
            fetchAllData();
        } catch (err) {
            setErrorMsg(err.message || 'Error al guardar notas');
        }
    }

    // Calificar turno
    async function handleRate(id) {
        try {
            await postJson(`/appointments/${id}/rating`, {
                stars: ratingStars,
                comment: ratingComment,
            });
            setSuccessMsg('Calificación guardada exitosamente.');
            setRatingId(null);
            setRatingComment('');
            fetchAllData();
        } catch (err) {
            setErrorMsg(err.message || 'Error al calificar');
        }
    }

    // Eliminar turno (Admin)
    async function handleDelete(id) {
        if (!window.confirm('¿Seguro que deseas eliminar este turno?')) return;
        try {
            await deleteJson(`/appointments/${id}`);
            setSuccessMsg('Turno eliminado.');
            fetchAllData();
        } catch (err) {
            setErrorMsg(err.message || 'Error al eliminar');
        }
    }

    // Formatear fecha
    function formatDate(isoString) {
        if (!isoString) return '-';
        const d = new Date(isoString);
        return d.toLocaleString('es-AR', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    }

    if (!currentUser) {
        return (
            <div className="my-10 max-w-lg mx-auto bg-cartoon border border-autumn/70 rounded-2xl p-8 sm:p-10 text-center shadow-2xl shadow-black/50">
                <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-autumn mb-2">
                    Acceso Restringido
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-smoke mb-3">
                    Iniciá sesión para continuar
                </h2>
                <p className="text-muted text-sm leading-relaxed mb-6">
                    Necesitás ingresar con tu cuenta para consultar, reservar o administrar turnos del salón.
                </p>
                <Link
                    to="/login"
                    className="inline-block bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-[0.14em] px-7 py-3.5 rounded-full transition-all shadow-lg shadow-autumn/25"
                >
                    Ir al Login
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Encabezado de página */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <span className="block text-xs font-bold uppercase tracking-widest text-autumn mb-1">
                        Agenda & Reservas
                    </span>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-smoke">
                        Panel de Gestión de Turnos
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={fetchAllData}
                    disabled={loading}
                    className="self-start sm:self-auto bg-cartoon hover:bg-onyx disabled:opacity-50 text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                    {loading ? 'Actualizando...' : 'Actualizar lista'}
                </button>
            </div>

            {/* Alertas */}
            {errorMsg && (
                <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-sm">
                    {errorMsg}
                </div>
            )}
            {successMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-sm">
                    {successMsg}
                </div>
            )}

            {/* SECCIÓN 1: FORMULARIO PARA AGENDAR TURNO */}
            <section className="bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8">
                <h2 className="font-display font-bold text-lg sm:text-xl text-smoke pb-4 mb-6 border-b border-subtle">
                    Agendar Nuevo Turno
                </h2>

                <form onSubmit={handleCreateAppointment} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {/* Selector de Servicio */}
                        <div>
                            <label
                                htmlFor="turno-service"
                                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                            >
                                Servicio
                            </label>
                            <select
                                id="turno-service"
                                value={formData.service}
                                onChange={(e) => handleServiceChange(e.target.value)}
                                required
                                className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke focus:outline-none transition-colors"
                            >
                                {services.map((s) => (
                                    <option key={s._id} value={s.name}>
                                        {s.name} (${s.price} - {s.durationMinutes} min)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selector de Barbero */}
                        <div>
                            <label
                                htmlFor="turno-barber"
                                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                            >
                                Barbero / Profesional
                            </label>
                            <select
                                id="turno-barber"
                                value={formData.barberUsername}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, barberUsername: e.target.value }))
                                }
                                required
                                className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke focus:outline-none transition-colors"
                            >
                                {barbers.map((b) => (
                                    <option key={b._id} value={b.username}>
                                        {b.displayName || b.username}{' '}
                                        {b.specialties?.length ? `(${b.specialties.join(', ')})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selector de Fecha y Hora */}
                        <div>
                            <label
                                htmlFor="turno-date"
                                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                            >
                                Fecha y Hora
                            </label>
                            <input
                                id="turno-date"
                                type="datetime-local"
                                value={formData.date}
                                onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                                required
                                className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke [color-scheme:dark] focus:outline-none transition-colors"
                            />
                        </div>

                        {/* Si es Admin, datos del cliente */}
                        {currentUser.role === 'admin' && (
                            <>
                                <div>
                                    <label
                                        htmlFor="turno-client-name"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        Nombre del Cliente
                                    </label>
                                    <input
                                        id="turno-client-name"
                                        type="text"
                                        placeholder="Nombre completo"
                                        value={formData.clientName}
                                        onChange={(e) =>
                                            setFormData((prev) => ({ ...prev, clientName: e.target.value }))
                                        }
                                        required
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="turno-client-email"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        Email del Cliente
                                    </label>
                                    <input
                                        id="turno-client-email"
                                        type="email"
                                        placeholder="cliente@correo.com"
                                        value={formData.clientEmail}
                                        onChange={(e) =>
                                            setFormData((prev) => ({ ...prev, clientEmail: e.target.value }))
                                        }
                                        required
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <label
                                htmlFor="turno-client-phone"
                                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                            >
                                Teléfono de Contacto
                            </label>
                            <input
                                id="turno-client-phone"
                                type="tel"
                                placeholder="+54 9 11..."
                                value={formData.clientPhone}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, clientPhone: e.target.value }))
                                }
                                className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="text-sm text-muted">
                            Precio total estimado:{' '}
                            <strong className="font-display font-extrabold text-xl text-smoke ml-1">
                                ${formData.price}
                            </strong>
                            <span className="ml-2 text-xs text-amber-500 bg-autumn/15 border border-autumn/40 px-2.5 py-0.5 rounded-full font-bold">
                                {formData.durationMinutes} min
                            </span>
                        </div>
                        <button
                            type="submit"
                            className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-[0.12em] px-6 py-3.5 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                        >
                            Confirmar y Agendar Turno
                        </button>
                    </div>
                </form>
            </section>

            {/* SECCIÓN 2: LISTADO DE TURNOS */}
            <section className="bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-subtle">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-smoke">
                        Listado de Turnos ({appointments.length})
                    </h2>
                    <span className="text-xs text-muted">
                        {currentUser.role === 'client' && 'Mostrando únicamente tus turnos solicitados'}
                        {currentUser.role === 'barber' && 'Mostrando turnos asignados a vos'}
                        {currentUser.role === 'admin' && 'Mostrando todos los turnos del establecimiento'}
                    </span>
                </div>

                {appointments.length === 0 ? (
                    <div className="bg-onyx border border-dashed border-subtle rounded-xl p-10 text-center text-muted text-sm">
                        No hay turnos registrados en este momento.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border border-subtle">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Fecha / Hora</th>
                                    <th>Cliente</th>
                                    <th>Barbero</th>
                                    <th>Servicio</th>
                                    <th>Precio</th>
                                    <th>Estado</th>
                                    <th>Notas / Reseña</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((app) => {
                                    const statusInfo = statusConfig[app.status] || {
                                        label: app.status,
                                        className: 'bg-subtle text-smoke border-subtle',
                                    };
                                    const isBarberOrAdmin =
                                        currentUser.role === 'admin' || currentUser.role === 'barber';
                                    const isClient = currentUser.role === 'client';

                                    return (
                                        <tr key={app._id}>
                                            <td className="font-semibold text-smoke whitespace-nowrap">
                                                {formatDate(app.date)}
                                            </td>

                                            <td>
                                                <div className="font-semibold text-smoke">{app.clientName}</div>
                                                <div className="text-xs text-muted">{app.clientEmail}</div>
                                                {app.clientPhone && (
                                                    <a
                                                        href={`https://wa.me/${app.clientPhone.replace(/[^0-9]/g, '')}?text=Hola%20${encodeURIComponent(app.clientName)},%20te%20escribimos%20por%20tu%20turno.`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-block mt-1.5 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition-colors"
                                                    >
                                                        WhatsApp
                                                    </a>
                                                )}
                                            </td>

                                            <td className="text-smoke">
                                                {app.barberName || app.barberUsername || 'Sin asignar'}
                                            </td>

                                            <td className="text-smoke">{app.service}</td>

                                            <td className="font-extrabold text-smoke whitespace-nowrap">
                                                ${app.price || 0}
                                            </td>

                                            <td>
                                                <span
                                                    className={`inline-block px-2.5 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${statusInfo.className}`}
                                                >
                                                    {statusInfo.label}
                                                </span>
                                            </td>

                                            {/* Notas y Calificaciones */}
                                            <td className="min-w-[210px]">
                                                {app.notes && (
                                                    <div className="bg-onyx border border-subtle rounded-lg p-2.5 text-xs text-smoke/90 mb-2">
                                                        <strong className="text-autumn">Corte:</strong> {app.notes}
                                                    </div>
                                                )}

                                                {app.rating?.stars ? (
                                                    <div className="text-xs text-amber-400">
                                                        {'★'.repeat(app.rating.stars)}
                                                        {'☆'.repeat(5 - app.rating.stars)}
                                                        {app.rating.comment && (
                                                            <span className="text-muted"> — &ldquo;{app.rating.comment}&rdquo;</span>
                                                        )}
                                                    </div>
                                                ) : app.status === 'completed' && isClient ? (
                                                    <div>
                                                        {ratingId === app._id ? (
                                                            <div className="bg-onyx border border-subtle rounded-xl p-3 space-y-2">
                                                                <div>
                                                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                                                                        Estrellas (1 a 5)
                                                                    </label>
                                                                    <select
                                                                        value={ratingStars}
                                                                        onChange={(e) => setRatingStars(Number(e.target.value))}
                                                                        className="w-full bg-cartoon border border-subtle focus:border-autumn rounded-md px-2.5 py-1.5 text-xs text-smoke focus:outline-none"
                                                                    >
                                                                        <option value={5}>5 ★★★★★</option>
                                                                        <option value={4}>4 ★★★★☆</option>
                                                                        <option value={3}>3 ★★★☆☆</option>
                                                                        <option value={2}>2 ★★☆☆☆</option>
                                                                        <option value={1}>1 ★☆☆☆☆</option>
                                                                    </select>
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    placeholder="Comentario sobre el corte..."
                                                                    value={ratingComment}
                                                                    onChange={(e) => setRatingComment(e.target.value)}
                                                                    className="w-full bg-cartoon border border-subtle focus:border-autumn rounded-md px-2.5 py-1.5 text-xs text-smoke placeholder:text-muted/40 focus:outline-none"
                                                                />
                                                                <div className="flex gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleRate(app._id)}
                                                                        className="bg-autumn hover:bg-autumnHover text-smoke px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer"
                                                                    >
                                                                        Enviar reseña
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setRatingId(null)}
                                                                        className="bg-cartoon hover:bg-subtle text-muted hover:text-smoke border border-subtle px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer"
                                                                    >
                                                                        Cancelar
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setRatingId(app._id);
                                                                    setRatingStars(5);
                                                                }}
                                                                className="bg-autumn/15 hover:bg-autumn/25 text-amber-400 border border-autumn/40 px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors"
                                                            >
                                                                Calificar
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : null}

                                                {isBarberOrAdmin && editingNotesId === app._id && (
                                                    <div className="mt-2 bg-onyx border border-subtle rounded-xl p-3 space-y-2">
                                                        <textarea
                                                            rows="2"
                                                            value={notesText}
                                                            onChange={(e) => setNotesText(e.target.value)}
                                                            placeholder="Notas del corte (ej. máquina 1.5, tijera arriba)..."
                                                            className="w-full bg-cartoon border border-subtle focus:border-autumn rounded-md px-2.5 py-1.5 text-xs text-smoke placeholder:text-muted/40 focus:outline-none"
                                                        />
                                                        <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSaveNotes(app._id)}
                                                                className="bg-autumn hover:bg-autumnHover text-smoke px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer"
                                                            >
                                                                Guardar ficha
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingNotesId(null)}
                                                                className="bg-cartoon hover:bg-subtle text-muted hover:text-smoke border border-subtle px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer"
                                                            >
                                                                Cerrar
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            <td className="text-center">
                                                <div className="flex flex-col gap-1.5 min-w-[130px]">
                                                    {isBarberOrAdmin && app.status === 'pending' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatusChange(app._id, 'confirmed')}
                                                            className="w-full bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            Confirmar
                                                        </button>
                                                    )}

                                                    {isBarberOrAdmin && app.status === 'confirmed' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatusChange(app._id, 'completed')}
                                                            className="w-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            Atendido / Pago
                                                        </button>
                                                    )}

                                                    {isBarberOrAdmin && editingNotesId !== app._id && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setEditingNotesId(app._id);
                                                                setNotesText(app.notes || '');
                                                            }}
                                                            className="w-full bg-onyx hover:bg-subtle text-smoke border border-subtle px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                                        >
                                                            {app.notes ? 'Editar nota' : '+ Nota corte'}
                                                        </button>
                                                    )}

                                                    {isClient && (app.status === 'pending' || app.status === 'confirmed') && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatusChange(app._id, 'cancelled')}
                                                            className="w-full bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            Cancelar
                                                        </button>
                                                    )}

                                                    {currentUser.role === 'admin' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(app._id)}
                                                            className="w-full bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                                        >
                                                            Eliminar
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
