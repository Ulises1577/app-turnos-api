import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useLogin from '../services/useLogin.jsx';    
import useApi from '../services/useApi.jsx';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useLogin();
    const { saveUserSession, postJson } = useApi();

    const [isRegistering, setIsRegistering] = useState(false);
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [registerData, setRegisterData] = useState({
        username: '',
        displayName: '',
        email: '',
        phone: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    // Login normal
    async function handleLogin(credentials) {
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            const res = await login(credentials);
            saveUserSession(res.token, {
                username: res.username,
                role: res.role
            });
            setSuccessMsg(`¡Bienvenido ${res.username} (${res.role})!`);
            setTimeout(() => {
                navigate('/turnos');
            }, 500);
        } catch (err) {
            setError(err.message || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    }

    // Registro público de clientes
    async function handleRegister(e) {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            await postJson('/users/register', registerData);
            setSuccessMsg('Registro exitoso. Iniciando sesión...');
            // Auto login
            await handleLogin({ username: registerData.username, password: registerData.password });
        } catch (err) {
            setError(err.message || 'Error al registrarse');
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: '650px', margin: '0 auto' }}>
            {/* Panel de Accesos Rápidos para Pruebas */}
            <div 
                style={{ 
                    backgroundColor: '#e8f4fd', 
                    border: '2px solid #3498db', 
                    borderRadius: '6px', 
                    padding: '16px', 
                    marginBottom: '25px' 
                }}
            >
                <div style={{ fontWeight: 'bold', color: '#2980b9', marginBottom: '8px' }}>
                    ⚡ Accesos Rápidos de Prueba (Trabajo Final)
                </div>
                <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '12px' }}>
                    Haz clic en cualquiera para iniciar sesión automáticamente y probar el rol correspondiente:
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        onClick={() => handleLogin({ username: 'uliadmin', password: 'admin' })}
                        disabled={loading}
                        style={{
                            backgroundColor: '#e74c3c',
                            color: '#ffffff',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.85rem'
                        }}
                    >
                        👑 Admin (uliadmin)
                    </button>

                    <button
                        type="button"
                        onClick={() => handleLogin({ username: 'barbero_matias', password: 'barbero123' })}
                        disabled={loading}
                        style={{
                            backgroundColor: '#f39c12',
                            color: '#ffffff',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.85rem'
                        }}
                    >
                        ✂️ Barbero Matías
                    </button>

                    <button
                        type="button"
                        onClick={() => handleLogin({ username: 'cliente_carlos', password: 'cliente123' })}
                        disabled={loading}
                        style={{
                            backgroundColor: '#27ae60',
                            color: '#ffffff',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.85rem'
                        }}
                    >
                        🙋 Cliente Carlos
                    </button>
                </div>
            </div>

            {/* Mensajes de Alerta */}
            {error && (
                <div 
                    style={{ 
                        backgroundColor: '#f8d7da', 
                        color: '#721c24', 
                        border: '1px solid #f5c6cb', 
                        padding: '10px 14px', 
                        borderRadius: '4px', 
                        marginBottom: '15px' 
                    }}
                >
                    ⚠️ {error}
                </div>
            )}
            {successMsg && (
                <div 
                    style={{ 
                        backgroundColor: '#d4edda', 
                        color: '#155724', 
                        border: '1px solid #c3e6cb', 
                        padding: '10px 14px', 
                        borderRadius: '4px', 
                        marginBottom: '15px' 
                    }}
                >
                    ✓ {successMsg}
                </div>
            )}

            {/* Formulario Principal */}
            <div 
                style={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #dcdde1', 
                    borderRadius: '6px', 
                    padding: '24px' 
                }}
            >
                <div style={{ display: 'flex', borderBottom: '2px solid #ecf0f1', marginBottom: '20px' }}>
                    <button
                        type="button"
                        onClick={() => setIsRegistering(false)}
                        style={{
                            flex: 1,
                            padding: '10px',
                            border: 'none',
                            backgroundColor: !isRegistering ? '#34495e' : '#ecf0f1',
                            color: !isRegistering ? '#ffffff' : '#7f8c8d',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        Iniciar Sesión
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsRegistering(true)}
                        style={{
                            flex: 1,
                            padding: '10px',
                            border: 'none',
                            backgroundColor: isRegistering ? '#34495e' : '#ecf0f1',
                            color: isRegistering ? '#ffffff' : '#7f8c8d',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        Registrarse como Cliente
                    </button>
                </div>

                {!isRegistering ? (
                    <form onSubmit={(e) => { e.preventDefault(); handleLogin(loginData); }}>
                        <div style={{ marginBottom: '14px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Usuario:
                            </label>
                            <input 
                                type="text"
                                value={loginData.username}
                                onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                                required
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                                Contraseña:
                            </label>
                            <input 
                                type="password"
                                value={loginData.password}
                                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                                required
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                backgroundColor: '#2ecc71',
                                color: '#ffffff',
                                border: 'none',
                                padding: '10px',
                                borderRadius: '4px',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                cursor: 'pointer'
                            }}
                        >
                            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister}>
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Nombre completo:</label>
                            <input 
                                type="text"
                                value={registerData.displayName}
                                onChange={e => setRegisterData({ ...registerData, displayName: e.target.value })}
                                required
                                placeholder="Ej: Juan Pérez"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Nombre de usuario:</label>
                            <input 
                                type="text"
                                value={registerData.username}
                                onChange={e => setRegisterData({ ...registerData, username: e.target.value })}
                                required
                                placeholder="Ej: juanperez"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Correo electrónico:</label>
                            <input 
                                type="email"
                                value={registerData.email}
                                onChange={e => setRegisterData({ ...registerData, email: e.target.value })}
                                required
                                placeholder="juan@correo.com"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Teléfono (WhatsApp):</label>
                            <input 
                                type="tel"
                                value={registerData.phone}
                                onChange={e => setRegisterData({ ...registerData, phone: e.target.value })}
                                placeholder="+5491122334455"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Contraseña:</label>
                            <input 
                                type="password"
                                value={registerData.password}
                                onChange={e => setRegisterData({ ...registerData, password: e.target.value })}
                                required
                                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                backgroundColor: '#3498db',
                                color: '#ffffff',
                                border: 'none',
                                padding: '10px',
                                borderRadius: '4px',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                cursor: 'pointer'
                            }}
                        >
                            {loading ? 'Creando cuenta...' : 'Crear Cuenta de Cliente'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}