import { useNavigate } from 'react-router-dom';
import MenuItem from './MenuItem';
import useApi from '../services/useApi';

const roleLabels = {
    admin: 'Admin',
    barber: 'Barbero',
};

export default function Menu({ visible = true }) {
    const { currentUser, logout } = useApi();
    const navigate = useNavigate();

    if (!visible) return null;

    const isAdmin = currentUser?.role === 'admin';
    const roleLabel = roleLabels[currentUser?.role] || currentUser?.role || 'Staff';

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <aside className="bg-cartoon border-b lg:border-b-0 lg:border-r border-subtle lg:w-64 shrink-0 px-4 py-3 lg:py-6 flex lg:flex-col justify-between gap-4 overflow-x-auto lg:overflow-x-visible">
            <div className="flex lg:flex-col gap-2 items-center lg:items-stretch w-full">
                <div className="hidden lg:block px-3 pb-3 mb-2 border-b border-subtle">
                    <span className="block font-display font-extrabold text-xl tracking-wider uppercase text-smoke">
                        BF
                    </span>
                    <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-muted mt-0.5">
                        Menú Interno
                    </span>
                </div>

                <MenuItem to="/turnos">
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>Turnos</span>
                </MenuItem>

                {isAdmin && (
                    <>
                        <MenuItem to="/servicios">
                            <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                                <circle cx="6" cy="6" r="3" />
                                <circle cx="6" cy="18" r="3" />
                                <path strokeLinecap="round" d="M20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12" />
                            </svg>
                            <span>Servicios</span>
                        </MenuItem>

                        <MenuItem to="/inventario">
                            <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <span>Gestor de Stock</span>
                        </MenuItem>

                        <MenuItem to="/users">
                            <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                            </svg>
                            <span>Usuarios</span>
                        </MenuItem>
                    </>
                )}

                <MenuItem to="/" end>
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
                    </svg>
                    <span>Ver Sitio Web</span>
                </MenuItem>
            </div>

            <div className="flex items-center lg:flex-col lg:items-stretch gap-3 lg:pt-4 lg:border-t lg:border-subtle shrink-0">
                {currentUser && (
                    <div className="hidden lg:flex items-center gap-3 px-2 py-2 rounded-lg bg-onyx/60 border border-subtle">
                        <span className="w-8 h-8 rounded-full bg-autumn text-smoke font-display font-bold text-xs uppercase flex items-center justify-center shrink-0">
                            {(currentUser.username || 'U').charAt(0)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-smoke truncate">
                                {currentUser.username}
                            </p>
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-500">
                                {roleLabel}
                            </span>
                        </div>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center lg:justify-start gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap bg-onyx hover:bg-autumn/15 text-amber-500 border border-subtle hover:border-autumn/50 transition-colors cursor-pointer"
                >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
                    </svg>
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
}