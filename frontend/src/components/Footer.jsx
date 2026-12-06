import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="bg-cartoon border-t border-subtle py-4 px-6 text-xs text-muted font-inter">
            <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                <span>© 2026 Black Fade • Panel de Gestión</span>
                <Link
                    to="/about"
                    className="hover:text-autumn transition-colors font-medium"
                >
                    Sobre Nosotros
                </Link>
            </div>
        </footer>
    );
}