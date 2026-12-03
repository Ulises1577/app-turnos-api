import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'maquinas', label: 'Máquinas' },
    { id: 'patilleras', label: 'Patilleras' },
    { id: 'tijeras', label: 'Tijeras' },
    { id: 'afeitado', label: 'Afeitado' },
    { id: 'insumos', label: 'Insumos' },
    { id: 'accesorios', label: 'Accesorios' },
];

export default function Catalog() {
    const { getJson } = useApi();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('todas');
    const [searchQuery, setSearchQuery] = useState('');
    const [cartNotice, setCartNotice] = useState('');

    async function fetchProducts() {
        setLoading(true);
        setErrorMsg('');
        try {
            const data = await getJson('/products');
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg(err?.message || 'No se pudo cargar el catálogo de herramientas.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filteredProducts = useMemo(() => {
        const normalizedSearch = searchQuery.trim().toLowerCase();
        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'todas' || product.category === selectedCategory;

            const matchesSearch =
                !normalizedSearch ||
                product.name?.toLowerCase().includes(normalizedSearch) ||
                product.brand?.toLowerCase().includes(normalizedSearch) ||
                product.description?.toLowerCase().includes(normalizedSearch);

            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    // Handler listo para conectar con el carrito en el Sprint 3
    function handleAddToCart(product) {
        setCartNotice(`"${product.name}" seleccionado. El carrito estará disponible en el próximo sprint.`);
        setTimeout(() => {
            setCartNotice('');
        }, 3500);
    }

    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter antialiased flex flex-col selection:bg-autumn selection:text-smoke">
            <Header />

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 py-12 lg:py-16">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12">
                    {/* Encabezado */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-8 border-b border-subtle">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-autumn">
                                Tienda Oficial Black Fade
                            </span>
                            <h1 className="font-display font-extrabold text-3xl sm:text-5xl uppercase text-smoke mt-1.5">
                                Catálogo de Herramientas
                            </h1>
                        </div>
                        <p className="text-muted text-sm sm:text-base max-w-xl">
                            Equipamiento profesional de barbería: máquinas inalámbricas, patilleras zero-gap, tijeras de acero japonés e insumos seleccionados.
                        </p>
                    </div>

                    {/* Barra de búsqueda y filtros por categoría */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-10">
                        <div className="flex flex-wrap items-center gap-2">
                            {CATEGORIES.map((category) => {
                                const isActive = selectedCategory === category.id;
                                return (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(category.id)}
                                        className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                                            isActive
                                                ? 'bg-autumn text-smoke border-autumn'
                                                : 'bg-cartoon text-muted border-subtle hover:border-autumn hover:text-smoke'
                                        }`}
                                    >
                                        {category.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="w-full lg:w-80">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por nombre o marca..."
                                aria-label="Buscar herramientas"
                                className="w-full bg-cartoon border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke placeholder:text-muted/50 focus:outline-none transition-colors"
                            />
                        </div>
                    </div>

                    {/* Feedback de carrito */}
                    {cartNotice && (
                        <div className="mb-6 p-3.5 rounded-lg bg-cartoon border border-autumn/60 text-smoke text-xs sm:text-sm flex items-center justify-between">
                            <span>{cartNotice}</span>
                            <button
                                type="button"
                                onClick={() => setCartNotice('')}
                                className="text-muted hover:text-smoke ml-4 cursor-pointer"
                            >
                                Cerrar
                            </button>
                        </div>
                    )}

                    {/* Estados de carga, error o grilla */}
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                            {[1, 2, 3, 4].map((skeleton) => (
                                <div
                                    key={skeleton}
                                    className="bg-cartoon border border-subtle rounded-xl p-5 h-80 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : errorMsg ? (
                        <div className="bg-cartoon border border-red-500/40 rounded-2xl p-8 text-center max-w-lg mx-auto">
                            <p className="text-red-200 text-sm mb-4">{errorMsg}</p>
                            <button
                                type="button"
                                onClick={fetchProducts}
                                className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                            >
                                Reintentar
                            </button>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="bg-cartoon border border-subtle rounded-2xl p-10 text-center">
                            <p className="text-smoke font-display font-bold text-lg mb-2">
                                No se encontraron herramientas
                            </p>
                            <p className="text-muted text-sm mb-5">
                                Probá cambiando la categoría o limpiando el texto de búsqueda.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedCategory('todas');
                                    setSearchQuery('');
                                }}
                                className="bg-onyx hover:bg-autumn text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                            >
                                Ver todas las herramientas
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                    onAddToCart={handleAddToCart}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* FOOTER */}
            <footer className="bg-cartoon border-t border-subtle py-8">
                <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
                    <span>© 2026 Black Fade - Todos los derechos reservados.</span>
                    <div className="flex items-center gap-6">
                        <Link to="/" className="hover:text-autumn transition-colors">
                            Inicio
                        </Link>
                        <Link to="/turnos" className="hover:text-autumn transition-colors">
                            Reservar turno
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
