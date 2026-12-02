export default function Field({
    label,
    children,
    required = false,
}) {
    return (
        <div className="field">
            <label>
                {label}
                {required && (
                    <span className="text-autumn ml-1" title="Este dato es obligatorio">
                        *
                    </span>
                )}
            </label>
            {children}
        </div>
    );
}