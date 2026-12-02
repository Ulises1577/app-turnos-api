import Field from './Field';

export default function TextField({
    label,
    value,
    onChange,
    type = 'text',
    placeholder = '',
    required = false,
    disabled = false,
}) {
    return (
        <Field label={label} required={required}>
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                onChange={(e) => onChange?.(e.target.value)}
            />
        </Field>
    );
}