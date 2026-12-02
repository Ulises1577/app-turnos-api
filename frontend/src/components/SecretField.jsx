import Field from './Field';

export default function SecretField({
    label,
    value,
    onChange,
    placeholder = '••••••••',
    required = false,
    disabled = false,
}) {
    return (
        <Field label={label} required={required}>
            <input
                type="password"
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange?.(e.target.value)}
                required={required}
                disabled={disabled}
            />
        </Field>
    );
}