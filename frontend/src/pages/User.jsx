import { useState } from "react";
import Form from '../components/Form';
import TextField from '../components/TextField';
import SecretField from '../components/SecretField';
import SelectField from '../components/SelectField';

export default function User() {
    const [data, setData] = useState({
        username: '',
        displayName: '',
        email: '',
        password: '',
        role: 'user',
    });

    function submitHandler(e) {
        e.preventDefault();

        if (!data.email.includes('@')) {
            alert('El correo electrónico no es válido');
            return; //Hacer esta validacion es util tanto en el backend como en el frontend
        }
        console.log(data);
    }

    return (
        <div className="max-w-2xl mx-auto">
            <Form title="Agregar Usuario" onSubmit={submitHandler} submitLabel="Guardar Usuario">
                <TextField
                    label="Nombre de usuario"
                    value={data.username}
                    onChange={(newValue) => setData((prev) => ({ ...prev, username: newValue }))}
                    required
                />

                <TextField
                    label="Nombre completo"
                    value={data.displayName}
                    onChange={(newValue) => setData((prev) => ({ ...prev, displayName: newValue }))}
                    required
                />

                <TextField
                    label="Correo Electrónico"
                    type="email"
                    value={data.email}
                    onChange={(newValue) => setData((prev) => ({ ...prev, email: newValue }))}
                    required
                />

                <SecretField
                    label="Contraseña"
                    value={data.password}
                    onChange={(newValue) => setData((prev) => ({ ...prev, password: newValue }))}
                    required
                />

                <SelectField
                    label="Rol"
                    value={data.role}
                    onChange={(newValue) => setData((prev) => ({ ...prev, role: newValue }))}
                    options={[
                        { value: 'client', label: 'Cliente' },
                        { value: 'barber', label: 'Barbero' },
                        { value: 'admin', label: 'Administrador' },
                    ]}
                    required
                />
            </Form>
        </div>
    );
}