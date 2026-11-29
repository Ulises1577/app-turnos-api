import MenuItem from './MenuItem';
import useApi from '../services/useApi';

export default function Menu({ visible = true }) { 
    const { currentUser } = useApi();

    return (
        <nav
            style={{
                backgroundColor: '#34495e',
                width: '180px',
                padding: '20px 10px',
                display: visible ? 'flex' : 'none',
                flexDirection: 'column',
                gap: '8px',
                borderRight: '2px solid #2c3e50'
            }}
        >
            <div style={{ color: '#ecf0f1', padding: '0 10px 10px', fontSize: '0.8rem', textTransform: 'uppercase', borderBottom: '1px solid #4a627a' }}>
                Navegación
            </div>

            <div style={{ backgroundColor: '#2c3e50', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/">🏠 Inicio</MenuItem>
            </div>
            <div style={{ backgroundColor: '#2c3e50', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/turnos">📅 Turnos</MenuItem>
            </div>
            <div style={{ backgroundColor: '#2c3e50', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/servicios">✂️ Servicios</MenuItem>
            </div>

            {currentUser?.role === 'admin' && (
                <div style={{ backgroundColor: '#2c3e50', padding: '8px', borderRadius: '4px' }}>
                    <MenuItem to="/users">👥 Usuarios</MenuItem> 
                </div>
            )}

            <div style={{ backgroundColor: '#2c3e50', padding: '8px', borderRadius: '4px', marginTop: '15px' }}>
                <MenuItem to="/login">🔑 {currentUser ? 'Cambiar Cuenta' : 'Ingresar'}</MenuItem> 
            </div>
        </nav>
    );
}