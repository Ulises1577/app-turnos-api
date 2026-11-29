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
                backgroundColor: '#2C2A21', 
                color: '#F0F1D9',
                padding: '14px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '2px solid #837D63'
            }}
        >
            <div 
                style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                onClick={() => navigate('/')}
            >
                <span style={{ fontWeight: '800', fontSize: '1.3rem', letterSpacing: '1px' }}>
                    Black Fade
                </span>
                <span style={{ color: '#837D63', fontSize: '0.9rem' }}>
                    | Panel de Gestión
                </span>
            </div>

            <div>
                {currentUser ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '0.9rem' }}>
                            {currentUser.username}
                        </span>
                        <span 
                            style={{ 
                                backgroundColor: '#837D63',
                                color: '#F0F1D9',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                fontSize: '0.8rem',
                                fontWeight: 'bold',
                                textTransform: 'uppercase'
                            }}
                        >
                            {currentUser.role}
                        </span>
                        <button 
                            onClick={handleLogout}
                            style={{
                                backgroundColor: '#837D63',
                                color: '#F0F1D9',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '0.8rem'
                            }}
                        >
                            Salir
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button
                            onClick={() => navigate('/login')}
                            style={{
                                backgroundColor: '#837D63',
                                color: '#F0F1D9',
                                border: 'none',
                                padding: '6px 14px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            Ingresar
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}