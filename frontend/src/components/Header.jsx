import { useNavigate } from 'react-router-dom';
import useApi from '../services/useApi';

const roleLabels = {
    admin: 'Admin',
    barber: 'Barbero',
    client: 'Cliente',
    user: 'Usuario',
};

export default function Header() {
    const { currentUser, logout } = useApi();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <header className="sticky top-0 z-40 w-full bg-onyx/90 backdrop-blur-md border-b border-subtle">
            <div className="px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="flex items-center gap-3 cursor-pointer group focus:outline-none"
                >
                    <span className="font-display font-extrabold text-2xl tracking-wider uppercase text-smoke group-hover:text-autumn transition-colors">
                        BF
                    </span>
                    <span className="hidden sm:inline-block text-subtle">|</span>
                    <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                        Panel de Gestión
                    </span>
                </button>

                <div>
                    {currentUser ? (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-smoke hidden sm:inline">
                                {currentUser.username}
                            </span>
                            <span className="bg-autumn/15 text-amber-500 border border-autumn/40 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider">
                                {roleLabels[currentUser.role] || currentUser.role}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="bg-cartoon hover:bg-autumn text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full transition-colors cursor-pointer"
                            >
                                Salir
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-sm px-6 py-2.5 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-autumn/25 cursor-pointer"
                        >
                            Ingresar
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}