import useApi from '../services/useApi.jsx';

export default function About() {
    const { currentUser } = useApi();

    return (
        <div className="max-w-2xl mx-auto bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8 space-y-4">
            <span className="block text-xs font-bold uppercase tracking-widest text-autumn">
                Black Fade • Salón & Tienda
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-smoke">
                Acerca del Sistema
            </h1>
            <p className="text-muted text-sm leading-relaxed">
                Plataforma de gestión interna de turnos, servicios y equipo para Black Fade Barbería.
            </p>
            {currentUser && (
                <div className="pt-4 border-t border-subtle text-xs text-muted">
                    Sesión activa como <strong className="text-smoke">{currentUser.username}</strong> ({currentUser.role}).
                </div>
            )}
        </div>
    );
}