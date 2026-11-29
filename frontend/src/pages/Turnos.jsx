import { useState, useEffect, useCallback } from 'react';
import useApi from '../services/useApi';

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
        clientPhone: ''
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
                getJson('/users/barbers')
            ]);
            setAppointments(appsData || []);
            setServices(servData || []);
            setBarbers(barbData || []);

            // Precargar servicio y barbero por defecto si están disponibles
            if (servData?.length > 0 && !formData.service) {
                setFormData(prev => ({
                    ...prev,
                    service: servData[0].name,
                    price: servData[0].price,
                    durationMinutes: servData[0].durationMinutes || 45
                }));
            }
            if (barbData?.length > 0 && !formData.barberUsername) {
                setFormData(prev => ({
                    ...prev,
                    barberUsername: barbData[0].username
                }));
            }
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
        const found = services.find(s => s.name === serviceName);
        setFormData(prev => ({
            ...prev,
            service: serviceName,
            price: found ? found.price : 0,
            durationMinutes: found ? found.durationMinutes : 45
        }));
    }

    // Crear turno
    async function handleCreateAppointment(e) {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!formData.date) {
            setErrorMsg('Por favor selecciona una fecha y horario para el turno.');
            return;
        }

        try {
            const payload = {
                ...formData,
                clientName: currentUser.role === 'client' ? (currentUser.displayName || currentUser.username) : formData.clientName,
                clientEmail: currentUser.role === 'client' ? (currentUser.email || `${currentUser.username}@correo.com`) : formData.clientEmail,
                clientPhone: formData.clientPhone || ''
            };

            await postJson('/appointments', payload);
            setSuccessMsg('¡Turno agendado con éxito!');
            setFormData(prev => ({ ...prev, date: '' }));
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
            setSuccessMsg(`Estado actualizado a: ${newStatus}`);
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
                comment: ratingComment
            });
            setSuccessMsg('¡Calificación guardada exitosamente!');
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
            timeStyle: 'short'
        });
    }

    if (!currentUser) {
        return (
            <div style={{ backgroundColor: '#ffffff', padding: '24px', border: '1px solid #ccc', borderRadius: '6px' }}>
                <h3>Acceso Restringido</h3>
                <p>Debes iniciar sesión para ver y reservar turnos.</p>
                <a 
                    href="/login"
                    style={{
                        display: 'inline-block',
                        backgroundColor: '#3498db',
                        color: '#fff',
                        padding: '8px 16px',
                        textDecoration: 'none',
                        borderRadius: '4px',
                        fontWeight: 'bold'
                    }}
                >
                    Ir al Login
                </a>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h2 style={{ margin: 0 }}>📅 Panel de Gestión de Turnos</h2>
                <button
                    onClick={fetchAllData}
                    disabled={loading}
                    style={{
                        backgroundColor: '#34495e',
                        color: '#fff',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    {loading ? 'Cargando...' : '🔄 Actualizar Lista'}
                </button>
            </div>

            {/* Alertas */}
            {errorMsg && (
                <div style={{ backgroundColor: '#e74c3c', color: '#fff', padding: '10px 14px', borderRadius: '4px', marginBottom: '15px', fontWeight: 'bold' }}>
                    ⚠️ {errorMsg}
                </div>
            )}
            {successMsg && (
                <div style={{ backgroundColor: '#2ecc71', color: '#fff', padding: '10px 14px', borderRadius: '4px', marginBottom: '15px', fontWeight: 'bold' }}>
                    ✓ {successMsg}
                </div>
            )}

            {/* SECCIÓN 1: FORMULARIO PARA AGENDAR TURNO */}
            <div 
                style={{ 
                    backgroundColor: '#ffffff', 
                    border: '2px solid #bdc3c7', 
                    borderRadius: '6px', 
                    padding: '18px', 
                    marginBottom: '25px' 
                }}
            >
                <h3 style={{ margin: '0 0 12px 0', borderBottom: '2px solid #34495e', paddingBottom: '6px' }}>
                    ➕ Agendar Nuevo Turno
                </h3>

                <form onSubmit={handleCreateAppointment}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '15px' }}>
                        {/* Selector de Servicio */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Servicio:
                            </label>
                            <select
                                value={formData.service}
                                onChange={e => handleServiceChange(e.target.value)}
                                required
                                style={{ width: '100%', padding: '8px', border: '1px solid #aaa', borderRadius: '4px' }}
                            >
                                {services.map(s => (
                                    <option key={s._id} value={s.name}>
                                        {s.name} (${s.price} - {s.durationMinutes}m)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selector de Barbero */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Barbero / Profesional:
                            </label>
                            <select
                                value={formData.barberUsername}
                                onChange={e => setFormData({ ...formData, barberUsername: e.target.value })}
                                required
                                style={{ width: '100%', padding: '8px', border: '1px solid #aaa', borderRadius: '4px' }}
                            >
                                {barbers.map(b => (
                                    <option key={b._id} value={b.username}>
                                        {b.displayName || b.username} {b.specialties?.length ? `(${b.specialties.join(', ')})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selector de Fecha y Hora */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Fecha y Hora:
                            </label>
                            <input 
                                type="datetime-local"
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                                required
                                style={{ width: '100%', padding: '7px', border: '1px solid #aaa', borderRadius: '4px' }}
                            />
                        </div>

                        {/* Si es Admin, datos del cliente */}
                        {currentUser.role === 'admin' && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                        Nombre del Cliente:
                                    </label>
                                    <input 
                                        type="text"
                                        placeholder="Nombre completo"
                                        value={formData.clientName}
                                        onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '7px', border: '1px solid #aaa', borderRadius: '4px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                        Email del Cliente:
                                    </label>
                                    <input 
                                        type="email"
                                        placeholder="cliente@correo.com"
                                        value={formData.clientEmail}
                                        onChange={e => setFormData({ ...formData, clientEmail: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '7px', border: '1px solid #aaa', borderRadius: '4px' }}
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Teléfono de Contacto:
                            </label>
                            <input 
                                type="tel"
                                placeholder="+54911..."
                                value={formData.clientPhone}
                                onChange={e => setFormData({ ...formData, clientPhone: e.target.value })}
                                style={{ width: '100%', padding: '7px', border: '1px solid #aaa', borderRadius: '4px' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.95rem' }}>
                            Precio Total Estimado: <strong style={{ color: '#27ae60', fontSize: '1.2rem' }}>${formData.price}</strong> ({formData.durationMinutes} min)
                        </div>
                        <button
                            type="submit"
                            style={{
                                backgroundColor: '#27ae60',
                                color: '#ffffff',
                                border: 'none',
                                padding: '10px 20px',
                                borderRadius: '4px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '1rem'
                            }}
                        >
                            Confirmar y Agendar Turno
                        </button>
                    </div>
                </form>
            </div>

            {/* SECCIÓN 2: LISTADO DE TURNOS */}
            <div 
                style={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #bdc3c7', 
                    borderRadius: '6px', 
                    padding: '18px' 
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 style={{ margin: 0 }}>
                        📋 Listado de Turnos ({appointments.length})
                    </h3>
                    <span style={{ fontSize: '0.85rem', color: '#666' }}>
                        {currentUser.role === 'client' && 'Mostrando únicamente tus turnos solicitados'}
                        {currentUser.role === 'barber' && 'Mostrando turnos asignados a ti'}
                        {currentUser.role === 'admin' && 'Mostrando todos los turnos del establecimiento'}
                    </span>
                </div>

                {appointments.length === 0 ? (
                    <div style={{ padding: '30px', textAlign: 'center', color: '#7f8c8d', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                        No hay turnos registrados en este momento.
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#2c3e50', color: '#ffffff' }}>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Fecha / Hora</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Cliente</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Barbero</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Servicio</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Precio</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Estado</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e' }}>Notas / Review</th>
                                    <th style={{ padding: '10px', border: '1px solid #34495e', textAlign: 'center' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(app => {
                                    // Colores sólidos para los estados
                                    const statusBadgeColor = 
                                        app.status === 'completed' ? '#2ecc71' :
                                        app.status === 'confirmed' ? '#3498db' :
                                        app.status === 'pending' ? '#f39c12' : '#e74c3c';

                                    const isBarberOrAdmin = currentUser.role === 'admin' || currentUser.role === 'barber';
                                    const isClient = currentUser.role === 'client';

                                    return (
                                        <tr key={app._id} style={{ borderBottom: '1px solid #ddd' }}>
                                            <td style={{ padding: '10px', fontWeight: 'bold' }}>
                                                {formatDate(app.date)}
                                            </td>

                                            <td style={{ padding: '10px' }}>
                                                <div><strong>{app.clientName}</strong></div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>{app.clientEmail}</div>
                                                {app.clientPhone && (
                                                    <a 
                                                        href={`https://wa.me/${app.clientPhone.replace(/[^0-9]/g, '')}?text=Hola%20${encodeURIComponent(app.clientName)},%20te%20escribimos%20por%20tu%20turno.`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        style={{ 
                                                            display: 'inline-block',
                                                            marginTop: '3px',
                                                            backgroundColor: '#25D366', 
                                                            color: '#fff', 
                                                            padding: '2px 6px', 
                                                            borderRadius: '3px', 
                                                            fontSize: '0.75rem', 
                                                            textDecoration: 'none',
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        💬 WhatsApp
                                                    </a>
                                                )}
                                            </td>

                                            <td style={{ padding: '10px' }}>
                                                {app.barberName || app.barberUsername || 'Sin Asignar'}
                                            </td>

                                            <td style={{ padding: '10px' }}>
                                                {app.service}
                                            </td>

                                            <td style={{ padding: '10px', fontWeight: 'bold', color: '#27ae60' }}>
                                                ${app.price || 0}
                                            </td>

                                            <td style={{ padding: '10px' }}>
                                                <span 
                                                    style={{ 
                                                        backgroundColor: statusBadgeColor, 
                                                        color: '#ffffff', 
                                                        padding: '4px 8px', 
                                                        borderRadius: '4px',
                                                        fontWeight: 'bold',
                                                        fontSize: '0.8rem',
                                                        textTransform: 'uppercase'
                                                    }}
                                                >
                                                    {app.status}
                                                </span>
                                            </td>

                                            {/* Notas y Calificaciones */}
                                            <td style={{ padding: '10px' }}>
                                                {/* Notas técnicas del barbero */}
                                                {app.notes && (
                                                    <div style={{ fontSize: '0.85rem', marginBottom: '4px', backgroundColor: '#fcf3cf', padding: '4px', borderRadius: '3px' }}>
                                                        📝 <strong>Corte:</strong> {app.notes}
                                                    </div>
                                                )}

                                                {/* Calificación del cliente */}
                                                {app.rating?.stars ? (
                                                    <div style={{ fontSize: '0.85rem', color: '#d35400' }}>
                                                        {'★'.repeat(app.rating.stars)}{'☆'.repeat(5 - app.rating.stars)}
                                                        {app.rating.comment && ` - "${app.rating.comment}"`}
                                                    </div>
                                                ) : app.status === 'completed' && isClient ? (
                                                    <div>
                                                        {ratingId === app._id ? (
                                                            <div style={{ backgroundColor: '#ebf5fb', padding: '6px', borderRadius: '4px' }}>
                                                                <div style={{ marginBottom: '4px' }}>
                                                                    <label style={{ fontSize: '0.8rem' }}>Estrellas (1 a 5): </label>
                                                                    <select 
                                                                        value={ratingStars} 
                                                                        onChange={e => setRatingStars(Number(e.target.value))}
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
                                                                    onChange={e => setRatingComment(e.target.value)}
                                                                    style={{ width: '100%', marginBottom: '4px', padding: '4px', fontSize: '0.8rem' }}
                                                                />
                                                                <button 
                                                                    onClick={() => handleRate(app._id)}
                                                                    style={{ backgroundColor: '#2980b9', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', marginRight: '4px' }}
                                                                >
                                                                    Enviar Review
                                                                </button>
                                                                <button 
                                                                    onClick={() => setRatingId(null)}
                                                                    style={{ backgroundColor: '#7f8c8d', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem' }}
                                                                >
                                                                    Cancelar
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => { setRatingId(app._id); setRatingStars(5); }}
                                                                style={{ backgroundColor: '#f39c12', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                                                            >
                                                                ⭐ Calificar
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : null}

                                                {/* Edición de notas para el barbero */}
                                                {isBarberOrAdmin && editingNotesId === app._id && (
                                                    <div style={{ marginTop: '6px', backgroundColor: '#eaeded', padding: '6px', borderRadius: '4px' }}>
                                                        <textarea 
                                                            rows="2"
                                                            value={notesText}
                                                            onChange={e => setNotesText(e.target.value)}
                                                            placeholder="Notas del corte (ej. maquina 1.5, tijera arriba)..."
                                                            style={{ width: '100%', padding: '4px', fontSize: '0.8rem' }}
                                                        />
                                                        <div style={{ marginTop: '4px', display: 'flex', gap: '4px' }}>
                                                            <button 
                                                                onClick={() => handleSaveNotes(app._id)}
                                                                style={{ backgroundColor: '#27ae60', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem' }}
                                                            >
                                                                Guardar Ficha
                                                            </button>
                                                            <button 
                                                                onClick={() => setEditingNotesId(null)}
                                                                style={{ backgroundColor: '#95a5a6', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem' }}
                                                            >
                                                                Cerrar
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            <td style={{ padding: '10px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                                                    {/* Barbero/Admin: Confirmar */}
                                                    {isBarberOrAdmin && app.status === 'pending' && (
                                                        <button
                                                            onClick={() => handleStatusChange(app._id, 'confirmed')}
                                                            style={{ backgroundColor: '#3498db', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', width: '100%' }}
                                                        >
                                                            ✓ Confirmar
                                                        </button>
                                                    )}

                                                    {/* Barbero/Admin: Marcar Completado */}
                                                    {isBarberOrAdmin && app.status === 'confirmed' && (
                                                        <button
                                                            onClick={() => handleStatusChange(app._id, 'completed')}
                                                            style={{ backgroundColor: '#2ecc71', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', width: '100%' }}
                                                        >
                                                            ✓ Atendido / Pago
                                                        </button>
                                                    )}

                                                    {/* Barbero/Admin: Ficha de notas */}
                                                    {isBarberOrAdmin && editingNotesId !== app._id && (
                                                        <button
                                                            onClick={() => { setEditingNotesId(app._id); setNotesText(app.notes || ''); }}
                                                            style={{ backgroundColor: '#95a5a6', color: '#fff', border: 'none', padding: '3px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', width: '100%' }}
                                                        >
                                                            📝 {app.notes ? 'Editar Nota' : '+ Nota Corte'}
                                                        </button>
                                                    )}

                                                    {/* Cliente: Cancelar turno */}
                                                    {isClient && (app.status === 'pending' || app.status === 'confirmed') && (
                                                        <button
                                                            onClick={() => handleStatusChange(app._id, 'cancelled')}
                                                            style={{ backgroundColor: '#e74c3c', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', width: '100%' }}
                                                        >
                                                            ✕ Cancelar
                                                        </button>
                                                    )}

                                                    {/* Admin: Eliminar */}
                                                    {currentUser.role === 'admin' && (
                                                        <button
                                                            onClick={() => handleDelete(app._id)}
                                                            style={{ backgroundColor: '#c0392b', color: '#fff', border: 'none', padding: '3px 6px', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', width: '100%' }}
                                                        >
                                                            🗑️ Eliminar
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
            </div>
        </div>
    );
}
