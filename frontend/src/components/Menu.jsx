import MenuItem from './MenuItem';
import useApi from '../services/useApi';

export default function Menu({ visible = true }) { 
    const { currentUser } = useApi();

    return (
        <nav
            style={{
                backgroundColor: '#2C2A21',
                width: '180px',
                padding: '24px 12px',
                display: visible ? 'flex' : 'none',
                flexDirection: 'column',
                gap: '8px',
                borderRight: '1px solid #837D63'
            }}
        >
            <div style={{ color: '#837D63', padding: '0 8px 10px', fontSize: '0.75rem', textTransform: 'uppercase', borderBottom: '1px solid #837D63', letterSpacing: '1px' }}>
                Menú Interno
            </div>

            <div style={{ backgroundColor: '#3d3a2e', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/">🌐 Sitio Web</MenuItem>
            </div>
            <div style={{ backgroundColor: '#3d3a2e', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/turnos">📅 Turnos</MenuItem>
            </div>
            <div style={{ backgroundColor: '#3d3a2e', padding: '8px', borderRadius: '4px' }}>
                <MenuItem to="/servicios">✂️ Servicios</MenuItem>
            </div>

            {currentUser?.role === 'admin' && (
                <div style={{ backgroundColor: '#3d3a2e', padding: '8px', borderRadius: '4px' }}>
                    <MenuItem to="/users">👥 Usuarios</MenuItem> 
                </div>
            )}

            <div style={{ backgroundColor: '#3d3a2e', padding: '8px', borderRadius: '4px', marginTop: '16px' }}>
                <MenuItem to="/login">🔑 {currentUser ? 'Cambiar Rol' : 'Ingresar'}</MenuItem> 
            </div>
        </nav>
    );
}