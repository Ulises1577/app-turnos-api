import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';
import localBlackFadeImg from '../assets/local_black_fade.svg';
import cortePeloImg from '../assets/corte-pelo.jpeg';
import corteBarbaImg from '../assets/perfilado-barba.jpg';
import corteBarbaPeloImg from '../assets/corte-pelo-barba.jpg';
import corteInfantilImg from '../assets/corte_infantil.svg';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';

const categoryLabels = {
    maquinas: 'Máquinas',
    patilleras: 'Patilleras',
    tijeras: 'Tijeras',
    afeitado: 'Afeitado',
    insumos: 'Insumos',
    accesorios: 'Accesorios',
};

const serviceImagesByName = {
    'Corte de Pelo': cortePeloImg,
    'Corte + Barba': corteBarbaPeloImg,
    'Perfilado de Barba': corteBarbaImg,
    'Corte Infantil': corteInfantilImg,
};

const defaultServices = [
    {
        _id: '1',
        name: 'Corte de Pelo',
        price: 7000,
        durationMinutes: 40,
        image: cortePeloImg,
        description: 'Corte tradicional o degradé con máquina y tijera.',
    },
    {
        _id: '2',
        name: 'Corte + Barba',
        price: 10000,
        durationMinutes: 60,
        image: corteBarbaPeloImg,
        description: 'Servicio combo completo con perfilado y toalla caliente.',
    },
    {
        _id: '3',
        name: 'Perfilado de Barba',
        price: 5000,
        durationMinutes: 30,
        image: corteBarbaImg,
        description: 'Delineado con navaja, toalla caliente y bálsamo hidratante.',
    },
    {
        _id: '4',
        name: 'Corte Infantil',
        price: 6000,
        durationMinutes: 35,
        image: corteInfantilImg,
        description: 'Atención personalizada y paciente para menores de 12 años.',
    },
];

const defaultCatalogProducts = [
    {
        _id: 'cat-1',
        name: 'Clipper Black Fade Pro',
        brand: 'Black Fade',
        category: 'maquinas',
        description: 'Motor magnético de 10.000 RPM con cuchilla fade de carbono.',
        price: 145000,
        stock: 6,
    },
    {
        _id: 'cat-2',
        name: 'Trimmer Patillera Zero-Gap',
        brand: 'Wahl',
        category: 'patilleras',
        description: 'Cuchilla en T expuesta 360° ideal para marcados y diseños.',
        price: 118000,
        stock: 3,
    },
    {
        _id: 'cat-3',
        name: 'Set Tijeras Acero Japonés 6"',
        brand: 'Mizutani',
        category: 'tijeras',
        description: 'Corte filo navaja + pulidora de 30 dientes con estuche de cuero.',
        price: 89000,
        stock: 5,
    },
    {
        _id: 'cat-4',
        name: 'Shaver Foil Titanium',
        brand: 'BabylissPro',
        category: 'afeitado',
        description: 'Afeitadora hipoalergénica de doble lámina para terminación al ras.',
        price: 95000,
        stock: 8,
    },
];

export default function Home() {
    const { getJson } = useApi();
    const [services, setServices] = useState(defaultServices);
    const [featuredProducts, setFeaturedProducts] = useState(defaultCatalogProducts);
    const [cartNotice, setCartNotice] = useState('');
    const cartTimerRef = useRef(null);

    useEffect(() => {
        getJson('/services')
            .then((data) => {
                if (data && data.length > 0) setServices(data);
                else setServices(defaultServices);
            })
            .catch(() => setServices(defaultServices));

        getJson('/products')
            .then((data) => {
                if (Array.isArray(data) && data.length > 0) {
                    setFeaturedProducts(data.slice(0, 4));
                } else {
                    setFeaturedProducts(defaultCatalogProducts);
                }
            })
            .catch(() => setFeaturedProducts(defaultCatalogProducts));

        return () => {
            if (cartTimerRef.current) clearTimeout(cartTimerRef.current);
        };
    }, [getJson]);

    function handleNavClick(e, sectionId) {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    function handleAddToCart(product) {
        setCartNotice(`"${product.name}" seleccionado. El carrito estará disponible en el próximo sprint.`);
        if (cartTimerRef.current) clearTimeout(cartTimerRef.current);
        cartTimerRef.current = setTimeout(() => {
            setCartNotice('');
        }, 3500);
    }

    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter antialiased selection:bg-autumn selection:text-smoke">
            <Header />

            <HeroSection />

            {/* ========================================================= */}
            {/* SECCIÓN SERVICIOS (30% Cartoon Black + 10% Autumn)        */}
            {/* ========================================================= */}
            <section id="servicios" className="py-20 lg:py-24 border-t border-subtle">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <span className="text-xs font-bold uppercase tracking-widest text-autumn">Turnos Online</span>
                        <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase text-smoke mt-1 mb-3">
                            Nuestros Servicios
                        </h2>
                        <p className="text-muted text-sm sm:text-base">
                            Conoce cada una de las experiencias que tenemos preparadas para vos.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {services.map((service) => {
                            const serviceImage =
                                service.image || serviceImagesByName[service.name] || localBlackFadeImg;
                            return (
                                <div
                                    key={service._id}
                                    className="bg-cartoon border border-subtle hover:border-autumn rounded-xl p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 group"
                                >
                                    <div>
                                        <div className="h-44 sm:h-48 rounded-lg overflow-hidden mb-4 bg-onyx">
                                            <img
                                                src={serviceImage}
                                                alt={service.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                        <h3 className="font-display font-bold text-lg text-smoke mb-1.5">
                                            {service.name}
                                        </h3>
                                        <p className="text-muted text-xs sm:text-sm leading-relaxed mb-4">
                                            {service.description || 'Experiencia completa de corte y cuidado personal.'}
                                        </p>
                                    </div>
                                    <div className="pt-3 border-t border-subtle flex items-center justify-between">
                                        <span className="font-extrabold text-lg text-smoke">${service.price}</span>
                                        <span className="text-xs font-bold text-amber-500 bg-autumn/15 border border-autumn/40 px-2.5 py-0.5 rounded-full">
                                            {service.durationMinutes || 45} min
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ========================================================= */}
            {/* CATÁLOGO DE HERRAMIENTAS                                  */}
            {/* ========================================================= */}
            <section id="catalogo" className="py-20 lg:py-24 bg-cartoon/40 border-t border-subtle">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-autumn">
                                Equipamiento Profesional
                            </span>
                            <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase text-smoke mt-1">
                                Catálogo de Herramientas
                            </h2>
                        </div>
                        <p className="text-muted text-sm sm:text-base max-w-lg">
                            Las mismas máquinas y filos que usamos en nuestros sillones, disponibles para tu estación de trabajo.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {featuredProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>

                    <div className="mt-10 flex justify-center">
                        <Link
                            to="/catalogo"
                            className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs sm:text-sm uppercase tracking-[0.14em] px-8 py-3.5 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-autumn/25"
                        >
                            Ver catálogo completo →
                        </Link>
                    </div>
                </div>
            </section>

            {/* ========================================================= */}
            {/* FOOTER MINIMALISTA (30% Cartoon Black)                    */}
            {/* ========================================================= */}
            <footer id="nosotros" className="bg-cartoon border-t border-subtle pt-14 pb-8">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16 pb-10 border-b border-subtle">
                    <div>
                        <div className="font-display font-extrabold text-xl uppercase tracking-wider text-smoke mb-3">
                            Black Fade
                        </div>
                        <p className="text-muted text-sm leading-relaxed max-w-sm">
                            Barbería clásica, estilismo masculino contemporáneo y tienda oficial de herramientas profesionales.
                        </p>
                    </div>
                    <div className="md:justify-self-center">
                        <div className="font-display font-bold text-sm uppercase tracking-wider text-smoke mb-3">
                            Navegación
                        </div>
                        <ul className="space-y-2 text-sm text-muted">
                            <li>
                                <a
                                    href="#inicio"
                                    onClick={(e) => handleNavClick(e, 'inicio')}
                                    className="hover:text-autumn transition-colors"
                                >
                                    Inicio
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#servicios"
                                    onClick={(e) => handleNavClick(e, 'servicios')}
                                    className="hover:text-autumn transition-colors"
                                >
                                    Servicios y Turnos
                                </a>
                            </li>
                            <li>
                                <Link
                                    to="/catalogo"
                                    className="hover:text-autumn transition-colors"
                                >
                                    Catálogo de Herramientas
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div className="md:justify-self-end">
                        <div className="font-display font-bold text-sm uppercase tracking-wider text-smoke mb-3">
                            Nuestro Local
                        </div>
                        <div className="space-y-2 text-sm text-muted">
                            <p>
                                <strong className="text-autumn">Ubicación:</strong> Av. Corrientes 1450, CABA
                            </p>
                            <p>
                                <strong className="text-autumn">Horarios:</strong> Martes a Sábado: 10:00 a 20:00 hs
                            </p>
                            <p>
                                <strong className="text-autumn">Teléfono:</strong> +54 9 11 4567-8901
                            </p>
                        </div>
                    </div>
                </div>
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 text-center text-muted text-xs pt-6">
                    © 2026 Black Fade - Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
}