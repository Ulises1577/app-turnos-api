import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import localBlackFadeImg from '../assets/local_black_fade.svg';
import interiorLocalImg from '../assets/local_interior_black_fade.svg';

const SLIDE_DURATION_MS = 5500;

const heroSlides = [
    {
        cornerTag: 'Salón Principal',
        title: 'Peluquería & Reserva de Turnos',
        description: 'Precisión artesanal, degradés limpios y cuidado clásico de barba. Elegí tu barbero y agendá tu cita en pocos clics.',
        image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=80',
        fallbackImage: interiorLocalImg,
        alt: 'Interior del salón Black Fade',
    },
    {
        cornerTag: 'Tienda Oficial',
        title: 'Catálogo de Herramientas',
        description: 'Equipamiento oficial de barbería: máquinas inalámbricas, trimmers zero-gap y tijeras de acero japonés para uso profesional.',
        image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80',
        fallbackImage: localBlackFadeImg,
        alt: 'Herramientas profesionales de barbería',
    },
];

const navLinks = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'catalogo', label: 'Catálogo' },
    { id: 'nosotros', label: 'Sobre nosotros' },
];

export default function HeroSection({ activeSection, onNavClick }) {
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [slideCycle, setSlideCycle] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const remainingRef = useRef(SLIDE_DURATION_MS);
    const startedAtRef = useRef(0);

    useEffect(() => {
        if (isPaused) return undefined;

        startedAtRef.current = Date.now();
        const timer = setTimeout(() => {
            remainingRef.current = SLIDE_DURATION_MS;
            setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
            setSlideCycle((prev) => prev + 1);
        }, remainingRef.current);

        return () => clearTimeout(timer);
    }, [currentSlide, slideCycle, isPaused]);

    function goToSlide(index) {
        remainingRef.current = SLIDE_DURATION_MS;
        setCurrentSlide(index);
        setSlideCycle((prev) => prev + 1);
    }

    function handleHeroMouseEnter() {
        if (startedAtRef.current > 0) {
            const elapsed = Date.now() - startedAtRef.current;
            remainingRef.current = Math.max(50, remainingRef.current - elapsed);
        }
        setIsPaused(true);
    }

    function handleHeroMouseLeave() {
        setIsPaused(false);
    }

    return (
        <>
            {/* Definición SVG invisible para el recorte diagonal con vértices suavizados */}
            <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
                <defs>
                    <clipPath id="blackfade-chevron-clip" clipPathUnits="objectBoundingBox">
                        <path
                            d="M 0.14,0.03
                               L 0.56,0.03
                               Q 0.62,0.03 0.66,0.08
                               L 0.95,0.44
                               Q 0.99,0.50 0.95,0.56
                               L 0.66,0.92
                               Q 0.62,0.97 0.56,0.97
                               L 0.14,0.97
                               Q 0.08,0.97 0.12,0.91
                               L 0.39,0.55
                               Q 0.42,0.50 0.39,0.45
                               L 0.12,0.09
                               Q 0.08,0.03 0.14,0.03 Z"
                        />
                    </clipPath>
                </defs>
            </svg>

            {/* 1. NAVBAR STICKY ALINEADA CON EL HERO */}
            <header className="sticky top-0 z-50 w-full bg-onyx/90 backdrop-blur-md border-b border-subtle">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 h-20 grid grid-cols-2 md:grid-cols-3 items-center">
                    {/* Logo BF alineado con el borde izquierdo del contenido */}
                    <a
                        href="#inicio"
                        onClick={(e) => onNavClick(e, 'inicio')}
                        className="justify-self-start font-display font-extrabold text-2xl tracking-wider uppercase text-smoke hover:text-autumn transition-colors focus:outline-none"
                    >
                        BF
                    </a>

                    {/* Enlaces centrados con subrayado hover */}
                    <nav className="hidden md:flex items-center justify-self-center gap-6 lg:gap-10 xl:gap-12 text-sm">
                        {navLinks.map((link) => (
                            <a
                                key={link.id}
                                href={`#${link.id}`}
                                onClick={(e) => onNavClick(e, link.id)}
                                className={`landing-nav-link ${activeSection === link.id ? 'active' : ''}`}
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    {/* Botón Ingresar (10% Acento Autumn) */}
                    <div className="justify-self-end flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-sm px-6 py-2.5 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-autumn/25 cursor-pointer"
                        >
                            Ingresar
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. HERO SECTION */}
            <section id="inicio" className="relative min-h-[calc(100vh-5rem)] flex items-center py-8 sm:py-10 lg:py-12 overflow-hidden">
                <div
                    id="hero-interactive-area"
                    onMouseEnter={handleHeroMouseEnter}
                    onMouseLeave={handleHeroMouseLeave}
                    className={`max-w-[1720px] w-full mx-auto px-6 sm:px-10 lg:px-12 relative z-10 ${isPaused ? 'paused' : ''}`}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* COLUMNA IZQUIERDA (5 columnas): Identidad y Textos */}
                        <div className="lg:col-span-5 flex flex-col justify-center space-y-8 lg:space-y-9">
                            <div>
                                <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-[4.25rem] xl:text-[5rem] 2xl:text-[5.75rem] leading-[0.92] tracking-tight uppercase text-smoke mb-6">
                                    BLACK
                                    <br />
                                    FADE
                                </h1>

                                <div className="relative min-h-[124px] sm:min-h-[132px]">
                                    {heroSlides.map((slide, idx) => (
                                        <div
                                            key={slide.cornerTag}
                                            className={`transition-all duration-500 ${
                                                idx === 0 ? '' : 'absolute inset-0'
                                            } ${
                                                currentSlide === idx
                                                    ? 'opacity-100 translate-y-0'
                                                    : 'opacity-0 translate-y-2 pointer-events-none'
                                            }`}
                                        >
                                            <h2 className="font-display font-bold text-xl sm:text-2xl 2xl:text-[1.65rem] uppercase tracking-wide text-autumn mb-2.5">
                                                {slide.title}
                                            </h2>
                                            <p className="text-muted text-base sm:text-[1.05rem] leading-relaxed max-w-xl">
                                                {slide.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Botones Fijos */}
                            <div className="flex flex-wrap items-center gap-4 pt-1">
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-sm sm:text-base px-7 py-3.5 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-autumn/30 cursor-pointer"
                                >
                                    Reservar ahora
                                </button>

                                <a
                                    href="#catalogo"
                                    onClick={(e) => onNavClick(e, 'catalogo')}
                                    className="bg-cartoon hover:bg-autumn text-smoke border border-subtle hover:border-autumn font-semibold text-sm sm:text-base px-6 py-3.5 rounded-full transition-colors duration-200"
                                >
                                    Explorar catálogo
                                </a>
                            </div>

                            {/* Indicadores de progreso */}
                            <div className="flex items-center gap-3.5 pt-2">
                                {heroSlides.map((item, idx) => (
                                    <button
                                        key={item.cornerTag}
                                        type="button"
                                        onClick={() => goToSlide(idx)}
                                        aria-label={`Ver ${item.cornerTag}`}
                                        className="h-1.5 w-16 sm:w-20 bg-cartoon rounded-full overflow-hidden cursor-pointer"
                                    >
                                        <div
                                            key={currentSlide === idx ? slideCycle : `idle-${idx}`}
                                            className={`h-full bg-autumn ${
                                                currentSlide === idx ? 'progress-bar-active' : 'w-0'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* COLUMNA DERECHA (7 columnas): COMPOSICIÓN DIAGONAL LIMPIA */}
                        <div className="lg:col-span-7 relative flex flex-col items-center lg:items-end">
                            <div className="chevron-stage">
                                <div className="chevron-masked-bg">
                                    {heroSlides.map((slide, index) => (
                                        <div
                                            key={slide.cornerTag}
                                            className={`slide-layer ${currentSlide === index ? 'active' : ''}`}
                                        >
                                            <img
                                                src={slide.image}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = slide.fallbackImage;
                                                }}
                                                alt={slide.alt}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Etiqueta flotante superior sin recorte del clip-path */}
                                <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 bg-onyx/85 backdrop-blur-md border border-subtle px-3.5 py-1 rounded-full">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-smoke">
                                        {heroSlides[currentSlide].cornerTag}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}