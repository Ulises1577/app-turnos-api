export default function Form({
    title,
    children,
    onSubmit,
    submitLabel = 'Enviar',
    onCancel,
    cancelLabel = 'Cancelar',
    disabled = false,
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8 space-y-5"
        >
            {title && (
                <h3 className="font-display font-bold text-lg sm:text-xl text-smoke pb-4 border-b border-subtle">
                    {title}
                </h3>
            )}

            <div className="space-y-4">{children}</div>

            <div className="form-buttons pt-2 border-t border-subtle">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={disabled}
                        className="bg-onyx hover:bg-subtle disabled:opacity-50 text-smoke border border-subtle font-semibold text-xs uppercase tracking-[0.12em] px-5 py-3 rounded-lg transition-colors cursor-pointer"
                    >
                        {cancelLabel}
                    </button>
                )}

                <button
                    type="submit"
                    disabled={disabled}
                    className="bg-autumn hover:bg-autumnHover disabled:opacity-50 text-smoke font-bold text-xs uppercase tracking-[0.12em] px-6 py-3 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                >
                    {submitLabel}
                </button>
            </div>
        </form>
    );
}