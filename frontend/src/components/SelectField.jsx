import Field from './Field';

export default function SelectField({
    label,
    value,
    onChange,
    options = [],
    required = false,
    disabled = false,
}) {
    return (
        <Field label={label} required={required}>
            <select
                onChange={(e) => onChange?.(e.target.value)}
                value={value}
                required={required}
                disabled={disabled}
            >
                <option value="" disabled>
                    -- Selecciona una opción --
                </option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}