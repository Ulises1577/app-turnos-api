import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter antialiased flex items-center justify-center px-4 selection:bg-autumn selection:text-smoke">
            <div className="w-full max-w-lg bg-cartoon border border-subtle rounded-2xl p-8 sm:p-10 text-center space-y-4">
                <span className="block font-display font-extrabold text-5xl text-autumn">404</span>
                <h1 className="font-display font-extrabold text-2xl uppercase text-smoke">
                    Página no encontrada
                </h1>
                <p className="text-muted text-sm leading-relaxed">
                    La ruta solicitada no existe o fue movida dentro del sitio o panel.
                </p>
                <div className="pt-2">
                    <Link
                        to="/"
                        className="inline-block bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-[0.14em] px-6 py-3 rounded-full transition-colors"
                    >
                        Volver al inicio
                    </Link>
                </div>
            </div>
        </div>
    );
}