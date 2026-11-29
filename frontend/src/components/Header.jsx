
import { useNavigate } from 'react-router-dom';
import useApi from '../services/useApi';

export default function Header() {
    const { currentUser, logout } = useApi();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <header 
            style={{ 
                backgroundColor: '#2c3e50', 
                color: '#ffffff',
                padding: '12px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '2px solid #1a252f'
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem' }}>💈</span>
                <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                    Gestión de Turnos - Barbería & Peluquería
                </span>
            </div>

            <div>
                {currentUser ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span>
                            Usuario: <strong>{currentUser.username}</strong>
                        </span>
                        <span 
                            style={{ 
                                backgroundColor: currentUser.role === 'admin' ? '#e74c3c' : currentUser.role === 'barber' ? '#f39c12' : '#27ae60',
                                color: '#ffffff',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                fontSize: '0.85rem',
                                fontWeight: 'bold',
                                textTransform: 'uppercase'
                            }}
                        >
                            {currentUser.role}
                        </span>
                        <button 
                            onClick={handleLogout}
                            style={{
                                backgroundColor: '#c0392b',
                                color: '#ffffff',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            Cerrar Sesión
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>
                            Sin sesión activa
                        </span>
                        <button
                            onClick={() => navigate('/login')}
                            style={{
                                backgroundColor: '#3498db',
                                color: '#ffffff',
                                border: 'none',
                                padding: '6px 14px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            Iniciar Sesión
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}