import { useState, useEffect, useCallback } from 'react';
import useApi from '../services/useApi';

export default function Services() {
    const { getJson, postJson, deleteJson, currentUser } = useApi();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [newService, setNewService] = useState({
        name: '',
        description: '',
        price: '',
        durationMinutes: 45
    });

    const fetchServices = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const data = await getJson('/services');
            setServices(data || []);
        } catch (err) {
            setErrorMsg(err.message || 'Error al cargar servicios');
        } finally {
            setLoading(false);
        }
    }, [getJson]);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    async function handleCreateService(e) {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        try {
            await postJson('/services', {
                ...newService,
                price: Number(newService.price),
                durationMinutes: Number(newService.durationMinutes)
            });
            setSuccessMsg('Servicio creado con éxito.');
            setNewService({ name: '', description: '', price: '', durationMinutes: 45 });
            fetchServices();
        } catch (err) {
            setErrorMsg(err.message || 'Error al crear servicio');
        }
    }

    async function handleDeleteService(id) {
        if (!window.confirm('¿Seguro que deseas eliminar este servicio?')) return;
        try {
            await deleteJson(`/services/${id}`);
            setSuccessMsg('Servicio eliminado.');
            fetchServices();
        } catch (err) {
            setErrorMsg(err.message || 'Error al eliminar');
        }
    }

    return (
        <div>
            <h2>✂️ Catálogo de Servicios y Precios</h2>

            {errorMsg && (
                <div style={{ backgroundColor: '#e74c3c', color: '#fff', padding: '10px 14px', borderRadius: '4px', marginBottom: '15px' }}>
                    ⚠️ {errorMsg}
                </div>
            )}
            {successMsg && (
                <div style={{ backgroundColor: '#2ecc71', color: '#fff', padding: '10px 14px', borderRadius: '4px', marginBottom: '15px' }}>
                    ✓ {successMsg}
                </div>
            )}

            {/* Formulario solo para Admin */}
            {currentUser?.role === 'admin' && (
                <div style={{ backgroundColor: '#ffffff', border: '2px solid #34495e', padding: '16px', borderRadius: '6px', marginBottom: '24px' }}>
                    <h3 style={{ margin: '0 0 12px 0' }}>➕ Agregar Nuevo Servicio (Panel Admin)</h3>
                    <form onSubmit={handleCreateService} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Nombre:</label>
                            <input 
                                type="text"
                                placeholder="Ej: Tintura o Alisado"
                                value={newService.name}
                                onChange={e => setNewService({ ...newService, name: e.target.value })}
                                required
                                style={{ width: '100%', padding: '6px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Precio ($):</label>
                            <input 
                                type="number"
                                placeholder="8000"
                                value={newService.price}
                                onChange={e => setNewService({ ...newService, price: e.target.value })}
                                required
                                style={{ width: '100%', padding: '6px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Duración (minutos):</label>
                            <input 
                                type="number"
                                value={newService.durationMinutes}
                                onChange={e => setNewService({ ...newService, durationMinutes: e.target.value })}
                                required
                                style={{ width: '100%', padding: '6px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Descripción:</label>
                            <input 
                                type="text"
                                placeholder="Detalles del servicio..."
                                value={newService.description}
                                onChange={e => setNewService({ ...newService, description: e.target.value })}
                                style={{ width: '100%', padding: '6px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                            <button
                                type="submit"
                                style={{
                                    backgroundColor: '#27ae60',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '8px 18px',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Guardar Servicio
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Listado de Servicios */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {services.map(s => (
                    <div 
                        key={s._id}
                        style={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #bdc3c7',
                            borderRadius: '6px',
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}
                    >
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{s.name}</h3>
                                <span style={{ backgroundColor: '#2ecc71', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    ${s.price}
                                </span>
                            </div>
                            <p style={{ color: '#555', fontSize: '0.9rem', marginBottom: '10px' }}>
                                {s.description || 'Sin descripción detallada.'}
                            </p>
                            <div style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>
                                ⏱️ Duración estimada: <strong>{s.durationMinutes} minutos</strong>
                            </div>
                        </div>

                        {currentUser?.role === 'admin' && (
                            <div style={{ marginTop: '14px', borderTop: '1px solid #eee', paddingTop: '8px', textAlign: 'right' }}>
                                <button
                                    onClick={() => handleDeleteService(s._id)}
                                    style={{
                                        backgroundColor: '#e74c3c',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '4px 10px',
                                        borderRadius: '3px',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Eliminar
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
