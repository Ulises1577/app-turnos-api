import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';

export default function Home() {
    const { currentUser, getJson } = useApi();
    const [stats, setStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(false);

    useEffect(() => {
        if (currentUser?.role === 'admin') {
            setLoadingStats(true);
            getJson('/appointments/stats')
                .then(data => setStats(data))
                .catch(err => console.error('Error stats:', err))
                .finally(() => setLoadingStats(false));
        }
    }, [currentUser, getJson]);

    return (
        <div style={{ maxWidth: '950px' }}>
            {/* Cabecera de Bienvenida */}
            <div 
                style={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #bdc3c7', 
                    borderRadius: '6px', 
                    padding: '24px', 
                    marginBottom: '20px' 
                }}
            >
                <h1 style={{ margin: '0 0 10px 0', fontSize: '1.8rem', color: '#2c3e50' }}>
                    💈 Sistema de Turnos para Barberías y Salones
                </h1>
                <p style={{ margin: 0, color: '#555', fontSize: '1.05rem', lineHeight: 1.5 }}>
                    Plataforma funcional para la gestión integral del salón: sincronización de agenda para barberos, reserva con prevención de colisiones para clientes y panel de control para el dueño del local.
                </p>

                {currentUser ? (
                    <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#e8f8f5', borderLeft: '4px solid #27ae60', borderRadius: '4px' }}>
                        Sesión iniciada como: <strong>{currentUser.username}</strong> | Rol: <strong>{currentUser.role.toUpperCase()}</strong>
                        <div style={{ marginTop: '8px' }}>
                            <Link 
                                to="/turnos"
                                style={{
                                    display: 'inline-block',
                                    backgroundColor: '#27ae60',
                                    color: '#fff',
                                    padding: '8px 16px',
                                    borderRadius: '4px',
                                    textDecoration: 'none',
                                    fontWeight: 'bold',
                                    fontSize: '0.9rem'
                                }}
                            >
                                📅 Ir al Panel de Turnos
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#fef9e7', borderLeft: '4px solid #f39c12', borderRadius: '4px' }}>
                        No has iniciado sesión aún. Puedes ingresar o usar los botones de prueba en el Login.
                        <div style={{ marginTop: '8px' }}>
                            <Link 
                                to="/login"
                                style={{
                                    display: 'inline-block',
                                    backgroundColor: '#3498db',
                                    color: '#fff',
                                    padding: '8px 16px',
                                    borderRadius: '4px',
                                    textDecoration: 'none',
                                    fontWeight: 'bold',
                                    fontSize: '0.9rem'
                                }}
                            >
                                🔑 Ir a Iniciar Sesión
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* DASHBOARD DE MÉTRICAS (Solo visible para el Administrador) */}
            {currentUser?.role === 'admin' && (
                <div style={{ marginBottom: '25px' }}>
                    <h2 style={{ color: '#2c3e50', marginBottom: '14px' }}>
                        📊 Métricas Generales del Local (Panel Dueño)
                    </h2>

                    {loadingStats ? (
                        <p>Cargando métricas...</p>
                    ) : stats ? (
                        <div>
                            {/* Tarjetas de Métricas Principales */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '18px' }}>
                                <div style={{ backgroundColor: '#27ae60', color: '#ffffff', padding: '16px', borderRadius: '6px' }}>
                                    <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>💰 Recaudación Estimada</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px' }}>
                                        ${stats.totalEarnings?.toLocaleString()}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '4px' }}>
                                        De turnos completados
                                    </div>
                                </div>

                                <div style={{ backgroundColor: '#2980b9', color: '#ffffff', padding: '16px', borderRadius: '6px' }}>
                                    <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>📈 Total de Turnos</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px' }}>
                                        {stats.totalAppointments}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '4px' }}>
                                        Registrados históricamente
                                    </div>
                                </div>

                                <div style={{ backgroundColor: '#8e44ad', color: '#ffffff', padding: '16px', borderRadius: '6px' }}>
                                    <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>📅 Turnos Para Hoy</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px' }}>
                                        {stats.todayAppointmentsCount}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '4px' }}>
                                        Programados para la fecha
                                    </div>
                                </div>

                                <div style={{ backgroundColor: '#d35400', color: '#ffffff', padding: '16px', borderRadius: '6px' }}>
                                    <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>⭐ Calificación Promedio</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px' }}>
                                        {stats.avgRating ? `${stats.avgRating} / 5` : 'N/A'}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '4px' }}>
                                        {stats.totalReviews} reseña(s) de clientes
                                    </div>
                                </div>
                            </div>

                            {/* Desglose por estados y por barbero */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #bdc3c7', padding: '16px', borderRadius: '6px' }}>
                                    <h4 style={{ margin: '0 0 10px 0' }}>Estado de los Turnos</h4>
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: 2 }}>
                                        <li>🟡 <strong>Pendientes:</strong> {stats.statusCounts?.pending || 0}</li>
                                        <li>🔵 <strong>Confirmados:</strong> {stats.statusCounts?.confirmed || 0}</li>
                                        <li>🟢 <strong>Completados:</strong> {stats.statusCounts?.completed || 0}</li>
                                        <li>🔴 <strong>Cancelados:</strong> {stats.statusCounts?.cancelled || 0}</li>
                                    </ul>
                                </div>

                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #bdc3c7', padding: '16px', borderRadius: '6px' }}>
                                    <h4 style={{ margin: '0 0 10px 0' }}>Rendimiento por Profesional</h4>
                                    {stats.barberStats && Object.keys(stats.barberStats).length > 0 ? (
                                        <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid #ccc', textAlign: 'left' }}>
                                                    <th>Barbero</th>
                                                    <th>Total</th>
                                                    <th>Atendidos</th>
                                                    <th>Generado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Object.entries(stats.barberStats).map(([name, data]) => (
                                                    <tr key={name} style={{ borderBottom: '1px solid #eee' }}>
                                                        <td style={{ padding: '6px 0' }}><strong>{name}</strong></td>
                                                        <td>{data.total}</td>
                                                        <td>{data.completed}</td>
                                                        <td style={{ color: '#27ae60', fontWeight: 'bold' }}>${data.earnings}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <p style={{ color: '#777', fontSize: '0.85rem' }}>No hay registros aún.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
}