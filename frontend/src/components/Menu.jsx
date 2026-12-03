import MenuItem from './MenuItem';
import useApi from '../services/useApi';

export default function Menu({ visible = true }) {
    const { currentUser } = useApi();

    if (!visible) return null;

    return (
        <aside className="bg-cartoon border-b lg:border-b-0 lg:border-r border-subtle lg:w-64 shrink-0 px-4 py-3 lg:py-6 flex lg:flex-col justify-between gap-4 overflow-x-auto lg:overflow-x-visible">
            <div className="flex lg:flex-col gap-2 items-center lg:items-stretch w-full">
                <div className="hidden lg:block px-3 pb-3 mb-2 border-b border-subtle text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                    Menú Interno
                </div>

                <MenuItem to="/" end>
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
                    </svg>
                    <span>Sitio Web</span>
                </MenuItem>

                <MenuItem to="/turnos">
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>Turnos</span>
                </MenuItem>

                <MenuItem to="/servicios">
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <circle cx="6" cy="6" r="3" />
                        <circle cx="6" cy="18" r="3" />
                        <path strokeLinecap="round" d="M20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12" />
                    </svg>
                    <span>Servicios</span>
                </MenuItem>

                <MenuItem to="/catalogo">
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
                    </svg>
                    <span>Catálogo</span>
                </MenuItem>

                {currentUser?.role === 'admin' && (
                    <MenuItem to="/users">
                        <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                        </svg>
                        <span>Usuarios</span>
                    </MenuItem>
                )}
            </div>

            <div className="lg:pt-4 lg:border-t lg:border-subtle shrink-0">
                <MenuItem to="/login">
                    <svg className="w-4 h-4 shrink-0 text-autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
                    </svg>
                    <span>{currentUser ? 'Cambiar cuenta' : 'Ingresar'}</span>
                </MenuItem>
            </div>
        </aside>
    );
}