import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useLogin from '../services/useLogin';
import useApi from '../services/useApi';
import interiorLocalImg from '../assets/local_interior_black_fade.svg';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useLogin();
    const { saveUserSession, postJson } = useApi();

    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [formData, setFormData] = useState({
        username: '',
        displayName: '',
        email: '',
        phone: '',
        password: '',
    });

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errorMsg) setErrorMsg('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');

        try {
            const username = formData.username.trim();
            if (isRegisterMode) {
                await postJson('/users/register', {
                    username,
                    displayName: formData.displayName.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                    password: formData.password,
                });
            }

            const res = await login({
                username,
                password: formData.password,
            });

            saveUserSession(res.token, {
                username: res.username,
                role: res.role,
            });
            navigate('/turnos');
        } catch (err) {
            setErrorMsg(err?.message || 'Credenciales inválidas. Verificá tus datos e intentá nuevamente.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter flex flex-col lg:flex-row selection:bg-autumn selection:text-smoke">
            {/* ========================================================= */}
            {/* COLUMNA IZQUIERDA: PANEL VISUAL DE MARCA (42% en Desktop) */}
            {/* ========================================================= */}
            <div className="relative hidden lg:flex lg:w-[42%] xl:w-[40%] flex-col justify-between p-10 xl:p-12 overflow-hidden border-r-2 border-autumn bg-cartoon">
                {/* Imagen de fondo con fallback local */}
                <img
                    src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=85"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = interiorLocalImg;
                    }}
                    alt="Interior Black Fade Barbería"
                    className="absolute inset-0 w-full h-full object-cover brightness-[0.55] contrast-110"
                />

                {/* Degradado oscuro superior e inferior para garantizar legibilidad del texto */}
                <div className="absolute inset-0 bg-gradient-to-b from-onyx/75 via-onyx/25 to-onyx/90" />

                {/* Logo BF arriba a la izquierda */}
                <div className="relative z-10">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="font-display font-extrabold text-2xl tracking-wider uppercase text-smoke hover:text-autumn transition-colors cursor-pointer"
                    >
                        BF
                    </button>
                </div>

                {/* Frase Editorial abajo a la izquierda */}
                <div className="relative z-10 max-w-sm">
                    <h2 className="font-display font-extrabold text-4xl xl:text-[2.6rem] leading-[1.08] text-smoke mb-4">
                        Precisión que se nota en cada corte.
                    </h2>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-autumn">
                        BLACK FADE • SALÓN & TIENDA OFICIAL
                    </p>
                </div>
            </div>

            {/* ========================================================= */}
            {/* COLUMNA DERECHA: FORMULARIO DE ACCESO (58% en Desktop)    */}
            {/* ========================================================= */}
            <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 bg-onyx">
                {/* Barra superior: Logo en móvil + Botón Volver */}
                <div className="flex items-center justify-between lg:justify-end w-full">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="lg:hidden font-display font-extrabold text-2xl tracking-wider uppercase text-smoke"
                    >
                        BF
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="text-xs sm:text-sm font-medium text-muted hover:text-smoke transition-colors flex items-center gap-2 cursor-pointer"
                    >
                        <span aria-hidden="true">←</span> Volver al inicio
                    </button>
                </div>

                {/* Contenedor Central de la Tarjeta */}
                <div className="my-auto py-8 flex justify-center items-center">
                    <div className="w-full max-w-[440px] bg-cartoon border border-autumn/70 rounded-2xl p-8 sm:p-10 shadow-2xl shadow-black/60">
                        {/* Encabezado de la Tarjeta */}
                        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-autumn mb-2">
                            Acceso Clientes y Staff
                        </span>

                        <h1 className="font-display font-extrabold text-3xl sm:text-[2rem] text-smoke mb-2">
                            {isRegisterMode ? 'Crear cuenta' : 'Iniciar sesión'}
                        </h1>

                        <p className="text-muted text-sm leading-relaxed mb-7">
                            {isRegisterMode
                                ? 'Registrate para agendar tus turnos y gestionar tus compras en el catálogo.'
                                : 'Ingresá para reservar tu turno, ver tu historial o administrar el salón.'}
                        </p>

                        {/* Mensaje de Error */}
                        {errorMsg && (
                            <div className="mb-5 p-3.5 rounded-lg bg-red-950/50 border border-red-500/40 text-red-200 text-xs leading-relaxed">
                                {errorMsg}
                            </div>
                        )}

                        {/* Formulario */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="username"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Usuario
                                </label>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    required
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Ej. uliadmin"
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>

                            {isRegisterMode && (
                                <>
                                    <div>
                                        <label
                                            htmlFor="displayName"
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                        >
                                            Nombre completo
                                        </label>
                                        <input
                                            id="displayName"
                                            name="displayName"
                                            type="text"
                                            required
                                            value={formData.displayName}
                                            onChange={handleChange}
                                            placeholder="Ej. Matías López"
                                            className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                        >
                                            Correo electrónico
                                        </label>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="tu@email.com"
                                            className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                        >
                                            Teléfono (opcional)
                                        </label>
                                        <input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+54 9 11..."
                                            className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                        />
                                    </div>
                                </>
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label
                                        htmlFor="password"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted"
                                    >
                                        Contraseña
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="text-[11px] font-semibold text-muted hover:text-autumn transition-colors cursor-pointer"
                                    >
                                        {showPassword ? 'Ocultar' : 'Mostrar'}
                                    </button>
                                </div>

                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-autumn hover:bg-autumnHover disabled:opacity-50 text-smoke font-bold text-xs uppercase tracking-[0.14em] py-3.5 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-autumn/25 cursor-pointer mt-2"
                            >
                                {loading
                                    ? 'Procesando...'
                                    : isRegisterMode
                                      ? 'Registrarme'
                                      : 'Ingresar'}
                            </button>
                        </form>

                        {/* Pie de la tarjeta: Alternar entre Login y Registro */}
                        <div className="mt-7 pt-5 border-t border-subtle text-center">
                            <p className="text-xs text-muted">
                                {isRegisterMode ? '¿Ya tenés una cuenta?' : '¿No tenés cuenta?'}{' '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsRegisterMode((prev) => !prev);
                                        setErrorMsg('');
                                    }}
                                    className="text-smoke hover:text-autumn font-semibold underline underline-offset-4 transition-colors cursor-pointer"
                                >
                                    {isRegisterMode ? 'Iniciá sesión' : 'Crear una cuenta'}
                                </button>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Espaciador inferior sutil para mantener centrado vertical perfecto */}
                <div className="text-center lg:text-right text-[11px] text-muted/60">
                    © 2026 Black Fade
                </div>
            </div>
        </div>
    );
}