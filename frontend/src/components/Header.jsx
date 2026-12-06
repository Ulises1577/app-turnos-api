import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useApi from '../services/useApi';

const roleLabels = {
    admin: 'Admin',
    barber: 'Barbero',
    client: 'Cliente',
    user: 'Usuario',
};

const navLinks = [
    { to: '/', label: 'Inicio', end: true },
    { to: '/catalogo', label: 'Catálogo' },
    { to: '/turnos', label: 'Mis Turnos' },
    { to: '/about', label: 'Sobre Nosotros' },
];

export default function Header() {
    const { currentUser, logout } = useApi();
    const navigate = useNavigate();
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const userMenuRef = useRef(null);

    const isStaff = currentUser?.role === 'admin' || currentUser?.role === 'barber';

    // Listo para conectar con CartContext en el próximo sprint
    const cartCount = 0;

    useEffect(() => {
        function handleOutsideClick(event) {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setUserMenuOpen(false);
            }
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setUserMenuOpen(false);
                setMobileMenuOpen(false);
            }
        }

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    function handleLogout() {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
        logout();
        navigate('/login');
    }

    return (
        <header className="sticky top-0 z-50 w-full bg-onyx/90 backdrop-blur-md border-b border-subtle">
            <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 h-20 flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
                {/* Izquierda: Logo BF + toggle móvil (solo para clientes/invitados) */}
                <div className="flex items-center gap-3 lg:justify-self-start">
                    {!isStaff && (
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Abrir menú de navegación"
                            aria-expanded={mobileMenuOpen}
                            className="md:hidden p-2 -ml-2 rounded-lg text-muted hover:text-smoke hover:bg-cartoon border border-transparent hover:border-subtle transition-colors cursor-pointer"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-5 h-5"
                                aria-hidden="true"
                            >
                                {mobileMenuOpen ? (
                                    <>
                                        <path d="M18 6 6 18" />
                                        <path d="m6 6 12 12" />
                                    </>
                                ) : (
                                    <>
                                        <path d="M4 6h16" />
                                        <path d="M4 12h16" />
                                        <path d="M4 18h16" />
                                    </>
                                )}
                            </svg>
                        </button>
                    )}

                    <Link
                        to="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="font-display font-extrabold text-2xl tracking-wider uppercase text-smoke hover:text-autumn transition-colors focus:outline-none"
                    >
                        BF
                    </Link>
                </div>

                {/* Centro: Barra de Vista Previa (Admin/Barbero) o Enlaces públicos */}
                {isStaff ? (
                    <div className="hidden md:flex items-center justify-center gap-3 bg-cartoon border border-subtle rounded-full pl-4 pr-1.5 py-1.5 min-w-0 max-w-md lg:max-w-xl xl:max-w-2xl">
                        <span className="text-xs text-muted truncate">
                            Estás previsualizando el sitio público — Para gestionar tus turnos y herramientas, volvé al panel.
                        </span>
                        <Link
                            to="/turnos"
                            className="shrink-0 bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs px-4 py-1.5 rounded-full transition-colors whitespace-nowrap shadow-md shadow-autumn/20"
                        >
                            ← Volver al Panel
                        </Link>
                    </div>
                ) : (
                    <nav
                        aria-label="Navegación principal"
                        className="hidden md:flex items-center justify-center gap-6 lg:gap-9 xl:gap-12 text-sm"
                    >
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={({ isActive }) =>
                                    `landing-nav-link whitespace-nowrap ${isActive ? 'active' : ''}`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>
                )}

                {/* Derecha: Carrito (oculto para staff) + Iniciar Sesión / Menú de usuario */}
                <div className="flex items-center justify-end gap-3 sm:gap-4 lg:justify-self-end">
                    {!isStaff && (
                        <button
                            type="button"
                            onClick={() => navigate('/catalogo')}
                            aria-label={`Carrito de compras (${cartCount} productos)`}
                            title={`Carrito (${cartCount})`}
                            className="relative p-2 rounded-lg text-smoke/85 hover:text-smoke hover:bg-cartoon border border-transparent hover:border-subtle transition-colors cursor-pointer"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-5 h-5"
                                aria-hidden="true"
                            >
                                <circle cx="9" cy="20" r="1.25" />
                                <circle cx="18" cy="20" r="1.25" />
                                <path d="M2.5 3.5h2.75l2.2 11.1a1.5 1.5 0 0 0 1.47 1.2h9.45a1.5 1.5 0 0 0 1.46-1.15l1.37-5.65H6.3" />
                            </svg>
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-autumn text-smoke text-[10px] font-bold leading-none flex items-center justify-center">
                                {cartCount}
                            </span>
                        </button>
                    )}

                    {currentUser ? (
                        <div className="relative" ref={userMenuRef}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className="flex items-center gap-2.5 bg-cartoon hover:border-autumn border border-subtle rounded-full pl-1.5 pr-3 py-1.5 transition-colors cursor-pointer"
                            >
                                <span className="w-7 h-7 rounded-full bg-autumn text-smoke font-display font-bold text-xs uppercase flex items-center justify-center">
                                    {(currentUser.username || 'U').charAt(0)}
                                </span>
                                <span className="hidden sm:inline text-sm font-medium text-smoke max-w-[120px] truncate">
                                    {currentUser.username}
                                </span>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    className={`w-4 h-4 text-muted transition-transform duration-200 ${
                                        userMenuOpen ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </button>

                            {userMenuOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 mt-2 w-56 rounded-xl bg-cartoon border border-subtle shadow-2xl py-2 z-50"
                                >
                                    <div className="px-4 py-2.5 border-b border-subtle">
                                        <p className="text-sm font-semibold text-smoke truncate">
                                            {currentUser.username}
                                        </p>
                                        <span className="inline-block mt-1 bg-autumn/15 text-amber-500 border border-autumn/40 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                            {roleLabels[currentUser.role] || currentUser.role}
                                        </span>
                                    </div>
                                    <Link
                                        to={isStaff ? '/turnos' : '/user'}
                                        role="menuitem"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="block px-4 py-2 text-sm text-muted hover:text-smoke hover:bg-onyx/60 transition-colors"
                                    >
                                        {isStaff ? 'Panel Interno' : 'Mi Perfil'}
                                    </Link>
                                    <div className="my-1 border-t border-subtle" />
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm font-medium text-amber-500 hover:bg-autumn/15 transition-colors cursor-pointer"
                                    >
                                        Cerrar Sesión
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-autumn/25 cursor-pointer whitespace-nowrap"
                        >
                            Iniciar Sesión
                        </button>
                    )}
                </div>
            </div>

            {/* Aviso de Vista Previa en móvil para Admin/Barbero */}
            {isStaff && (
                <div className="md:hidden border-t border-subtle bg-cartoon px-4 py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-muted leading-snug">
                        Estás previsualizando el sitio público — Para gestionar tus turnos y herramientas, volvé al panel.
                    </span>
                    <Link
                        to="/turnos"
                        className="shrink-0 bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap"
                    >
                        ← Volver al Panel
                    </Link>
                </div>
            )}

            {/* Menú móvil desplegable (solo para clientes/invitados) */}
            {!isStaff && mobileMenuOpen && (
                <nav
                    aria-label="Navegación móvil"
                    className="md:hidden border-t border-subtle bg-onyx px-6 py-4 flex flex-col gap-3 text-sm"
                >
                    {navLinks.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            onClick={() => setMobileMenuOpen(false)}
                            className={({ isActive }) =>
                                `landing-nav-link self-start ${isActive ? 'active' : ''}`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            )}
        </header>
    );
}