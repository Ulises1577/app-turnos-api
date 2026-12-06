import localBlackFadeImg from '../assets/local_black_fade.svg';

const categoryLabels = {
    maquinas: 'Máquinas',
    patilleras: 'Patilleras',
    tijeras: 'Tijeras',
    afeitado: 'Afeitado',
    insumos: 'Insumos',
    accesorios: 'Accesorios',
};

function getStockBadge(stock) {
    const qty = Number(stock ?? 0);
    if (qty <= 0) {
        return {
            label: 'Sin stock',
            className: 'bg-red-950/90 text-red-200 border border-red-500/40',
        };
    }
    if (qty <= 3) {
        return {
            label: `Últimas ${qty} u.`,
            className: 'bg-autumn text-smoke border border-autumn',
        };
    }
    return {
        label: 'En stock',
        className: 'bg-onyx/85 text-smoke border border-subtle',
    };
}

export default function ProductCard({ product, onAddToCart }) {
    const stock = Number(product.stock ?? 0);
    const isOutOfStock = stock <= 0;
    const stockBadge = getStockBadge(stock);
    const categoryLabel = categoryLabels[product.category] || product.category || 'Herramienta';
    const basePrice = Number(product.price || 0);
    const discountPercentage = Math.min(99, Math.max(0, Number(product.discountPercentage || 0)));
    const hasDiscount = discountPercentage > 0;
    const finalPrice = hasDiscount
        ? Math.round(basePrice * (1 - discountPercentage / 100))
        : basePrice;

    return (
        <article className="bg-cartoon border border-subtle hover:border-autumn rounded-xl p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group">
            <div>
                <div className="relative h-48 rounded-lg overflow-hidden mb-4 bg-onyx border border-subtle">
                    <img
                        src={product.imageUrl || localBlackFadeImg}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = localBlackFadeImg;
                        }}
                        alt={product.name}
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                            isOutOfStock ? 'opacity-50 grayscale' : 'group-hover:scale-105'
                        }`}
                    />
                    {hasDiscount && (
                        <span className="absolute top-2.5 left-2.5 z-10 bg-autumn text-smoke border border-autumn text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg">
                            -{discountPercentage}% OFF
                        </span>
                    )}
                    <span
                        className={`absolute top-2.5 right-2.5 z-10 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm ${stockBadge.className}`}
                    >
                        {stockBadge.label}
                    </span>
                </div>

                <div className="text-[11px] font-bold uppercase tracking-wider text-autumn mb-1">
                    {product.brand ? `${product.brand} • ${categoryLabel}` : categoryLabel}
                </div>

                <h3 className="font-display font-bold text-base sm:text-lg text-smoke mb-1.5">
                    {product.name}
                </h3>

                <p className="text-muted text-xs sm:text-sm leading-relaxed mb-4 line-clamp-2">
                    {product.description || 'Herramienta profesional seleccionada por el equipo de Black Fade.'}
                </p>
            </div>

            <div className="pt-3 border-t border-subtle flex items-center justify-between gap-3">
                {hasDiscount ? (
                    <div className="flex flex-col">
                        <span className="line-through text-zinc-500 text-xs leading-tight">
                            ${basePrice.toLocaleString('es-AR')}
                        </span>
                        <span className="font-extrabold text-lg text-amber-400 leading-tight">
                            ${finalPrice.toLocaleString('es-AR')}
                        </span>
                    </div>
                ) : (
                    <span className="font-extrabold text-lg text-smoke">
                        ${basePrice.toLocaleString('es-AR')}
                    </span>
                )}

                <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart?.(product)}
                    className="text-xs font-bold bg-onyx hover:bg-autumn disabled:bg-onyx/60 disabled:text-muted/50 disabled:border-subtle disabled:cursor-not-allowed text-smoke border border-subtle hover:border-autumn px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                    {isOutOfStock ? 'Agotado' : 'Agregar al carrito'}
                </button>
            </div>
        </article>
    );
}
