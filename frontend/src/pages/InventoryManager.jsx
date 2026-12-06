import { useState, useEffect, useMemo, useCallback } from 'react';
import useApi from '../services/useApi';
import localBlackFadeImg from '../assets/local_black_fade.svg';

const CATEGORIES = [
    { id: 'maquinas', label: 'Máquinas' },
    { id: 'patilleras', label: 'Patilleras' },
    { id: 'tijeras', label: 'Tijeras' },
    { id: 'afeitado', label: 'Afeitado' },
    { id: 'insumos', label: 'Insumos' },
    { id: 'accesorios', label: 'Accesorios' },
];

const categoryLabels = {
    maquinas: 'Máquinas',
    patilleras: 'Patilleras',
    tijeras: 'Tijeras',
    afeitado: 'Afeitado',
    insumos: 'Insumos',
    accesorios: 'Accesorios',
};

const emptyForm = {
    name: '',
    brand: '',
    category: 'maquinas',
    description: '',
    price: '',
    stock: '0',
    imageUrl: '',
    onSale: false,
    discountPercentage: '10',
    isActive: true,
};

function calculateFinalPrice(price, discountPercentage) {
    const base = Math.max(0, Number(price) || 0);
    const discount = Math.min(99, Math.max(0, Number(discountPercentage) || 0));
    if (discount <= 0) return base;
    return Math.round(base * (1 - discount / 100));
}

function getStockBadge(stock) {
    const qty = Number(stock ?? 0);
    if (qty <= 0) {
        return {
            label: 'Sin stock',
            className: 'bg-red-950/80 text-red-200 border border-red-500/40',
        };
    }
    if (qty <= 3) {
        return {
            label: `Últimas ${qty} u.`,
            className: 'bg-autumn/20 text-amber-400 border border-autumn/50',
        };
    }
    return {
        label: `${qty} u.`,
        className: 'bg-onyx text-smoke border border-subtle',
    };
}

export default function InventoryManager() {
    const { getJson, postJson, putJson, deleteJson } = useApi();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('todas');
    const [onlyOffers, setOnlyOffers] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [previewImgError, setPreviewImgError] = useState(false);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const data = await getJson('/products?includeInactive=true');
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg(err?.message || 'Error al cargar el inventario de herramientas.');
        } finally {
            setLoading(false);
        }
    }, [getJson]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        if (!modalOpen) return;
        function handleKeyDown(e) {
            if (e.key === 'Escape' && !saving) {
                setModalOpen(false);
            }
        }
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [modalOpen, saving]);

    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'todas' || product.category === selectedCategory;
            const matchesOffer =
                !onlyOffers || Number(product.discountPercentage || 0) > 0;
            const matchesSearch =
                !query ||
                product.name?.toLowerCase().includes(query) ||
                product.brand?.toLowerCase().includes(query) ||
                product.description?.toLowerCase().includes(query);
            return matchesCategory && matchesOffer && matchesSearch;
        });
    }, [products, searchQuery, selectedCategory, onlyOffers]);

    const stats = useMemo(() => {
        const total = products.length;
        const outOfStock = products.filter((p) => Number(p.stock ?? 0) <= 0).length;
        const onSaleCount = products.filter((p) => Number(p.discountPercentage || 0) > 0).length;
        return { total, outOfStock, onSaleCount };
    }, [products]);

    function openCreateModal() {
        setEditingProduct(null);
        setFormData(emptyForm);
        setFormError('');
        setPreviewImgError(false);
        setModalOpen(true);
    }

    function openEditModal(product) {
        const discount = Number(product.discountPercentage || 0);
        setEditingProduct(product);
        setFormData({
            name: product.name || '',
            brand: product.brand || '',
            category: product.category || 'maquinas',
            description: product.description || '',
            price: product.price !== undefined ? String(product.price) : '',
            stock: product.stock !== undefined ? String(product.stock) : '0',
            imageUrl: product.imageUrl || '',
            onSale: discount > 0,
            discountPercentage: discount > 0 ? String(discount) : '10',
            isActive: product.isActive !== undefined ? Boolean(product.isActive) : true,
        });
        setFormError('');
        setPreviewImgError(false);
        setModalOpen(true);
    }

    function closeModal() {
        if (saving) return;
        setModalOpen(false);
        setEditingProduct(null);
        setFormError('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setFormError('');
        setErrorMsg('');
        setSuccessMsg('');

        const trimmedName = formData.name.trim();
        const trimmedBrand = formData.brand.trim();
        const trimmedDescription = formData.description.trim();
        const trimmedImage = formData.imageUrl.trim();
        const numericPrice = Number(formData.price);
        const numericStock = Number(formData.stock);
        const numericDiscount = formData.onSale ? Number(formData.discountPercentage) : 0;

        if (trimmedName.length < 3) {
            setFormError('El nombre debe tener al menos 3 caracteres.');
            return;
        }
        if (!trimmedBrand) {
            setFormError('La marca es obligatoria.');
            return;
        }
        if (!trimmedDescription) {
            setFormError('La descripción es obligatoria.');
            return;
        }
        if (!trimmedImage) {
            setFormError('La URL de imagen es obligatoria.');
            return;
        }
        if (Number.isNaN(numericPrice) || numericPrice < 0) {
            setFormError('El precio base debe ser un número mayor o igual a 0.');
            return;
        }
        if (Number.isNaN(numericStock) || numericStock < 0) {
            setFormError('El stock debe ser un número mayor o igual a 0.');
            return;
        }
        if (
            formData.onSale &&
            (Number.isNaN(numericDiscount) || numericDiscount < 1 || numericDiscount > 99)
        ) {
            setFormError('El porcentaje de descuento debe estar entre 1% y 99%.');
            return;
        }

        const payload = {
            name: trimmedName,
            brand: trimmedBrand,
            category: formData.category,
            description: trimmedDescription,
            price: numericPrice,
            stock: numericStock,
            imageUrl: trimmedImage,
            discountPercentage: numericDiscount,
            isActive: Boolean(formData.isActive),
        };

        setSaving(true);
        try {
            if (editingProduct) {
                await putJson(`/products/${editingProduct._id}`, payload);
                setSuccessMsg(`"${trimmedName}" actualizado correctamente.`);
            } else {
                await postJson('/products', payload);
                setSuccessMsg(`"${trimmedName}" agregado al inventario.`);
            }
            setModalOpen(false);
            setEditingProduct(null);
            fetchProducts();
        } catch (err) {
            setFormError(err?.message || 'No se pudo guardar la herramienta.');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(product) {
        if (!window.confirm(`¿Seguro que deseas eliminar "${product.name}" del inventario?`)) {
            return;
        }
        setErrorMsg('');
        setSuccessMsg('');
        try {
            await deleteJson(`/products/${product._id}`);
            setSuccessMsg(`"${product.name}" eliminado del inventario.`);
            fetchProducts();
        } catch (err) {
            setErrorMsg(err?.message || 'Error al eliminar la herramienta.');
        }
    }

    const previewBasePrice = Number(formData.price || 0);
    const previewDiscount = formData.onSale
        ? Math.min(99, Math.max(0, Number(formData.discountPercentage || 0)))
        : 0;
    const previewFinalPrice = calculateFinalPrice(previewBasePrice, previewDiscount);
    const previewThumbnail =
        !previewImgError && formData.imageUrl.trim()
            ? formData.imageUrl.trim()
            : localBlackFadeImg;

    return (
        <div className="space-y-8">
            {/* Encabezado */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <span className="block text-xs font-bold uppercase tracking-widest text-autumn mb-1">
                        Administración de Tienda
                    </span>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-smoke">
                        Gestor de Stock y Ofertas
                    </h1>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={fetchProducts}
                        disabled={loading}
                        className="bg-cartoon hover:bg-onyx disabled:opacity-50 text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                        {loading ? 'Actualizando...' : 'Actualizar'}
                    </button>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="bg-autumn hover:bg-autumnHover text-smoke text-xs font-bold uppercase tracking-[0.12em] px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                    >
                        + Nueva Herramienta
                    </button>
                </div>
            </div>

            {/* Resumen rápido */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-cartoon border border-subtle rounded-xl p-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
                        Herramientas Cargadas
                    </span>
                    <span className="block font-display font-extrabold text-2xl text-smoke mt-1">
                        {stats.total}
                    </span>
                </div>
                <div className="bg-cartoon border border-subtle rounded-xl p-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
                        En Oferta Activa
                    </span>
                    <span className="block font-display font-extrabold text-2xl text-amber-400 mt-1">
                        {stats.onSaleCount}
                    </span>
                </div>
                <div className="bg-cartoon border border-subtle rounded-xl p-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
                        Sin Stock
                    </span>
                    <span className="block font-display font-extrabold text-2xl text-red-300 mt-1">
                        {stats.outOfStock}
                    </span>
                </div>
            </div>

            {errorMsg && (
                <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-sm">
                    {errorMsg}
                </div>
            )}
            {successMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-sm">
                    {successMsg}
                </div>
            )}

            {/* Filtros */}
            <div className="bg-cartoon border border-subtle rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setSelectedCategory('todas')}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                            selectedCategory === 'todas'
                                ? 'bg-autumn text-smoke border-autumn'
                                : 'bg-onyx text-muted border-subtle hover:border-autumn hover:text-smoke'
                        }`}
                    >
                        Todas
                    </button>
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                                selectedCategory === cat.id
                                    ? 'bg-autumn text-smoke border-autumn'
                                    : 'bg-onyx text-muted border-subtle hover:border-autumn hover:text-smoke'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-smoke bg-onyx border border-subtle px-3 py-2 rounded-lg cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={onlyOffers}
                            onChange={(e) => setOnlyOffers(e.target.checked)}
                            className="accent-amber-600 w-4 h-4 cursor-pointer"
                        />
                        <span>Solo en oferta</span>
                    </label>
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar herramienta o marca..."
                        aria-label="Buscar en inventario"
                        className="w-full sm:w-64 bg-onyx border border-subtle focus:border-autumn rounded-lg px-3.5 py-2 text-sm text-smoke placeholder:text-muted/50 focus:outline-none transition-colors"
                    />
                </div>
            </div>

            {/* Listado */}
            {loading ? (
                <div className="bg-cartoon border border-subtle rounded-2xl p-10 text-center text-muted text-sm">
                    Cargando inventario...
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="bg-cartoon border border-dashed border-subtle rounded-2xl p-10 text-center space-y-3">
                    <p className="font-display font-bold text-lg text-smoke">
                        No hay herramientas para mostrar
                    </p>
                    <p className="text-muted text-sm">
                        Ajustá los filtros o creá una nueva herramienta para la tienda.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Tabla en escritorio */}
                    <div className="hidden lg:block bg-cartoon border border-subtle rounded-2xl overflow-hidden">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Herramienta</th>
                                    <th>Categoría</th>
                                    <th>Precio / Oferta</th>
                                    <th>Stock</th>
                                    <th className="text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((product) => {
                                    const discount = Number(product.discountPercentage || 0);
                                    const hasDiscount = discount > 0;
                                    const basePrice = Number(product.price || 0);
                                    const finalPrice = calculateFinalPrice(basePrice, discount);
                                    const stockBadge = getStockBadge(product.stock);

                                    return (
                                        <tr key={product._id}>
                                            <td>
                                                <div className="flex items-center gap-3.5">
                                                    <img
                                                        src={product.imageUrl || localBlackFadeImg}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = localBlackFadeImg;
                                                        }}
                                                        alt={product.name}
                                                        className="w-14 h-14 rounded-lg object-cover bg-onyx border border-subtle shrink-0"
                                                    />
                                                    <div className="min-w-0 max-w-md">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-display font-bold text-smoke truncate">
                                                                {product.name}
                                                            </span>
                                                            {product.isActive === false && (
                                                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-800 text-muted border border-subtle">
                                                                    Oculto
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="block text-xs font-semibold text-autumn">
                                                            {product.brand}
                                                        </span>
                                                        <p className="text-xs text-muted line-clamp-1 mt-0.5">
                                                            {product.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="text-xs font-semibold text-muted">
                                                    {categoryLabels[product.category] || product.category}
                                                </span>
                                            </td>
                                            <td>
                                                {hasDiscount ? (
                                                    <div className="space-y-1">
                                                        <span className="inline-block bg-autumn text-smoke text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full">
                                                            -{discount}% OFF
                                                        </span>
                                                        <div className="flex items-baseline gap-2">
                                                            <span className="line-through text-zinc-500 text-xs">
                                                                ${basePrice.toLocaleString('es-AR')}
                                                            </span>
                                                            <span className="font-extrabold text-amber-400">
                                                                ${finalPrice.toLocaleString('es-AR')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="font-extrabold text-smoke">
                                                        ${basePrice.toLocaleString('es-AR')}
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <span
                                                    className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${stockBadge.className}`}
                                                >
                                                    {stockBadge.label}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(product)}
                                                        className="bg-onyx hover:bg-autumn text-smoke border border-subtle hover:border-autumn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(product)}
                                                        className="bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Tarjetas en móvil / tablet */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
                        {filteredProducts.map((product) => {
                            const discount = Number(product.discountPercentage || 0);
                            const hasDiscount = discount > 0;
                            const basePrice = Number(product.price || 0);
                            const finalPrice = calculateFinalPrice(basePrice, discount);
                            const stockBadge = getStockBadge(product.stock);

                            return (
                                <div
                                    key={product._id}
                                    className="bg-cartoon border border-subtle rounded-xl p-4 space-y-4"
                                >
                                    <div className="flex items-start gap-3.5">
                                        <img
                                            src={product.imageUrl || localBlackFadeImg}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = localBlackFadeImg;
                                            }}
                                            alt={product.name}
                                            className="w-16 h-16 rounded-lg object-cover bg-onyx border border-subtle shrink-0"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-autumn">
                                                    {product.brand} • {categoryLabels[product.category] || product.category}
                                                </span>
                                                <span
                                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${stockBadge.className}`}
                                                >
                                                    {stockBadge.label}
                                                </span>
                                            </div>
                                            <h3 className="font-display font-bold text-base text-smoke mt-0.5">
                                                {product.name}
                                            </h3>
                                            <p className="text-xs text-muted line-clamp-2 mt-1">
                                                {product.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-subtle flex items-center justify-between gap-3">
                                        {hasDiscount ? (
                                            <div className="flex items-center gap-2">
                                                <span className="bg-autumn text-smoke text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full">
                                                    -{discount}%
                                                </span>
                                                <span className="line-through text-zinc-500 text-xs">
                                                    ${basePrice.toLocaleString('es-AR')}
                                                </span>
                                                <span className="font-extrabold text-amber-400">
                                                    ${finalPrice.toLocaleString('es-AR')}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="font-extrabold text-smoke">
                                                ${basePrice.toLocaleString('es-AR')}
                                            </span>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(product)}
                                                className="bg-onyx hover:bg-autumn text-smoke border border-subtle hover:border-autumn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(product)}
                                                className="bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Modal rápido de Creación / Edición */}
            {modalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="inventory-modal-title"
                    onClick={closeModal}
                    className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-2xl bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8 shadow-2xl my-8"
                    >
                        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-subtle">
                            <div>
                                <span className="block text-[11px] font-bold uppercase tracking-widest text-autumn">
                                    {editingProduct ? 'Editar Herramienta' : 'Alta de Producto'}
                                </span>
                                <h2
                                    id="inventory-modal-title"
                                    className="font-display font-bold text-xl text-smoke mt-0.5"
                                >
                                    {editingProduct ? editingProduct.name : 'Nueva Herramienta'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="text-muted hover:text-smoke border border-subtle rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                            >
                                Cerrar
                            </button>
                        </div>

                        {formError && (
                            <div className="mb-5 p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-sm">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="inv-name"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        Nombre
                                    </label>
                                    <input
                                        id="inv-name"
                                        type="text"
                                        required
                                        minLength={3}
                                        placeholder="Ej. Clipper Black Fade Pro"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="inv-brand"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        Marca
                                    </label>
                                    <input
                                        id="inv-brand"
                                        type="text"
                                        required
                                        placeholder="Ej. Wahl / BabylissPro"
                                        value={formData.brand}
                                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="inv-category"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        Categoría
                                    </label>
                                    <select
                                        id="inv-category"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke focus:outline-none transition-colors"
                                    >
                                        {CATEGORIES.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="inv-price"
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                        >
                                            Precio Base ($)
                                        </label>
                                        <input
                                            id="inv-price"
                                            type="number"
                                            min="0"
                                            required
                                            placeholder="120000"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-3.5 py-2.5 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="inv-stock"
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                        >
                                            Stock
                                        </label>
                                        <input
                                            id="inv-stock"
                                            type="number"
                                            min="0"
                                            required
                                            value={formData.stock}
                                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-3.5 py-2.5 text-sm text-smoke focus:outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* URL de imagen + miniatura en vivo */}
                            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                <div className="flex-1">
                                    <label
                                        htmlFor="inv-image"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                    >
                                        URL de Imagen
                                    </label>
                                    <input
                                        id="inv-image"
                                        type="text"
                                        required
                                        placeholder="https://i.imgur.com/ejemplo.jpg"
                                        value={formData.imageUrl}
                                        onChange={(e) => {
                                            setPreviewImgError(false);
                                            setFormData({ ...formData, imageUrl: e.target.value });
                                        }}
                                        className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                    />
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <img
                                        src={previewThumbnail}
                                        onError={() => setPreviewImgError(true)}
                                        alt="Miniatura previa"
                                        className="w-16 h-16 rounded-lg object-cover bg-onyx border border-subtle"
                                    />
                                    <span className="text-[11px] text-muted sm:hidden">Miniatura</span>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="inv-description"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Descripción
                                </label>
                                <textarea
                                    id="inv-description"
                                    rows={3}
                                    required
                                    placeholder="Características técnicas de la herramienta..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors resize-none"
                                />
                            </div>

                            {/* Sistema de Ofertas */}
                            <div className="bg-onyx border border-subtle rounded-xl p-4 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={formData.onSale}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    onSale: e.target.checked,
                                                    discountPercentage:
                                                        e.target.checked &&
                                                        (!formData.discountPercentage ||
                                                            Number(formData.discountPercentage) <= 0)
                                                            ? '10'
                                                            : formData.discountPercentage,
                                                })
                                            }
                                            className="accent-amber-600 w-4 h-4 cursor-pointer"
                                        />
                                        <span className="text-sm font-bold text-smoke">
                                            En Oferta
                                        </span>
                                    </label>

                                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={formData.isActive}
                                            onChange={(e) =>
                                                setFormData({ ...formData, isActive: e.target.checked })
                                            }
                                            className="accent-amber-600 w-4 h-4 cursor-pointer"
                                        />
                                        <span className="text-xs font-medium text-muted">
                                            Visible en tienda
                                        </span>
                                    </label>
                                </div>

                                {formData.onSale && (
                                    <div className="pt-3 border-t border-subtle grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                        <div>
                                            <label
                                                htmlFor="inv-discount"
                                                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                            >
                                                % de Descuento (1 - 99)
                                            </label>
                                            <input
                                                id="inv-discount"
                                                type="number"
                                                min="1"
                                                max="99"
                                                required={formData.onSale}
                                                value={formData.discountPercentage}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        discountPercentage: e.target.value,
                                                    })
                                                }
                                                className="w-full bg-cartoon border border-subtle focus:border-autumn rounded-lg px-4 py-2.5 text-sm text-smoke focus:outline-none transition-colors"
                                            />
                                        </div>

                                        <div className="bg-cartoon border border-autumn/40 rounded-lg p-3 flex items-center justify-between gap-3">
                                            <div>
                                                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                                                    Precio Final Calculado
                                                </span>
                                                <div className="flex items-baseline gap-2 mt-0.5">
                                                    <span className="line-through text-zinc-500 text-xs">
                                                        ${previewBasePrice.toLocaleString('es-AR')}
                                                    </span>
                                                    <span className="font-extrabold text-lg text-amber-400">
                                                        ${previewFinalPrice.toLocaleString('es-AR')}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="bg-autumn text-smoke text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full">
                                                -{previewDiscount}% OFF
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-subtle flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="bg-onyx hover:bg-subtle text-muted hover:text-smoke border border-subtle text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-lg transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-autumn hover:bg-autumnHover disabled:opacity-60 text-smoke font-bold text-xs uppercase tracking-[0.12em] px-6 py-3 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                                >
                                    {saving
                                        ? 'Guardando...'
                                        : editingProduct
                                            ? 'Guardar Cambios'
                                            : 'Crear Herramienta'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
