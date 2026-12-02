import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useUser from '../services/useUser';
import useApi from '../services/useApi';
import Form from '../components/Form';
import TextField from '../components/TextField';
import SecretField from '../components/SecretField';
import SelectField from '../components/SelectField';

const roleLabels = {
    admin: { label: 'Admin', className: 'bg-autumn/15 text-amber-400 border-autumn/40' },
    barber: { label: 'Barbero', className: 'bg-sky-500/15 text-sky-400 border-sky-500/40' },
    client: { label: 'Cliente', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40' },
    user: { label: 'Usuario', className: 'bg-subtle text-smoke border-subtle' },
};

const emptyUserForm = {
    username: '',
    displayName: '',
    email: '',
    phone: '',
    password: '',
    role: 'barber',
    specialties: '',
};

export default function Users() {
    const { currentUser } = useApi();
    const { getUsers, createUser, updateUser, deleteUser } = useUser();

    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingUsername, setEditingUsername] = useState(null);
    const [formData, setFormData] = useState(emptyUserForm);

    const fetchUsers = useCallback(async () => {
        if (currentUser?.role !== 'admin') return;
        setLoading(true);
        setErrorMsg('');
        try {
            const res = await getUsers();
            setList(res || []);
        } catch (err) {
            setErrorMsg(err.message || 'Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    }, [currentUser, getUsers]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    function openCreateForm() {
        setEditingUsername(null);
        setFormData(emptyUserForm);
        setShowForm(true);
        setErrorMsg('');
        setSuccessMsg('');
    }

    function openEditForm(user) {
        setEditingUsername(user.username);
        setFormData({
            username: user.username,
            displayName: user.displayName || '',
            email: user.email || '',
            phone: user.phone || '',
            password: '',
            role: user.role || 'client',
            specialties: Array.isArray(user.specialties) ? user.specialties.join(', ') : '',
        });
        setShowForm(true);
        setErrorMsg('');
        setSuccessMsg('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        const specialtiesArray = formData.specialties
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);

        try {
            if (editingUsername) {
                const payload = {
                    displayName: formData.displayName.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                    role: formData.role,
                    specialties: specialtiesArray,
                };
                if (formData.password.trim()) {
                    payload.password = formData.password;
                }
                await updateUser(editingUsername, payload);
                setSuccessMsg(`Usuario "${editingUsername}" actualizado.`);
            } else {
                await createUser({
                    username: formData.username.trim(),
                    displayName: formData.displayName.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                    password: formData.password,
                    role: formData.role,
                    specialties: specialtiesArray,
                });
                setSuccessMsg(`Usuario "${formData.username.trim()}" creado.`);
            }

            setShowForm(false);
            setEditingUsername(null);
            setFormData(emptyUserForm);
            fetchUsers();
        } catch (err) {
            setErrorMsg(err.message || 'Error al guardar el usuario');
        }
    }

    async function handleDelete(username) {
        if (username === currentUser?.username) {
            setErrorMsg('No podés eliminar tu propio usuario activo.');
            return;
        }
        if (!window.confirm(`¿Seguro que deseas eliminar a "${username}"?`)) return;

        setErrorMsg('');
        setSuccessMsg('');
        try {
            await deleteUser(username);
            setSuccessMsg(`Usuario "${username}" eliminado.`);
            fetchUsers();
        } catch (err) {
            setErrorMsg(err.message || 'Error al eliminar usuario');
        }
    }

    if (currentUser?.role !== 'admin') {
        return (
            <div className="my-10 max-w-lg mx-auto bg-cartoon border border-autumn/70 rounded-2xl p-8 sm:p-10 text-center shadow-2xl shadow-black/50">
                <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-autumn mb-2">
                    Solo Administración
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-smoke mb-3">
                    Acceso Restringido
                </h2>
                <p className="text-muted text-sm leading-relaxed mb-6">
                    Esta sección está disponible únicamente para cuentas con rol de administrador.
                </p>
                <Link
                    to={currentUser ? '/turnos' : '/login'}
                    className="inline-block bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-[0.14em] px-7 py-3.5 rounded-full transition-all shadow-lg shadow-autumn/25"
                >
                    {currentUser ? 'Volver a Turnos' : 'Ir al Login'}
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <span className="block text-xs font-bold uppercase tracking-widest text-autumn mb-1">
                        Equipo & Clientes
                    </span>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-smoke">
                        Gestión de Usuarios
                    </h1>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={fetchUsers}
                        disabled={loading}
                        className="bg-cartoon hover:bg-onyx disabled:opacity-50 text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                        {loading ? 'Actualizando...' : 'Actualizar lista'}
                    </button>
                    <button
                        type="button"
                        onClick={() => (showForm ? setShowForm(false) : openCreateForm())}
                        className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                    >
                        {showForm ? 'Cerrar formulario' : '+ Nuevo Usuario'}
                    </button>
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

            {showForm && (
                <Form
                    title={editingUsername ? `Editar usuario: ${editingUsername}` : 'Crear Nuevo Usuario'}
                    onSubmit={handleSubmit}
                    submitLabel={editingUsername ? 'Guardar Cambios' : 'Crear Usuario'}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingUsername(null);
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        <TextField
                            label="Nombre de usuario"
                            value={formData.username}
                            onChange={(val) => setFormData((prev) => ({ ...prev, username: val }))}
                            placeholder="ej. barbero_enzo"
                            disabled={Boolean(editingUsername)}
                            required
                        />

                        <TextField
                            label="Nombre completo"
                            value={formData.displayName}
                            onChange={(val) => setFormData((prev) => ({ ...prev, displayName: val }))}
                            placeholder="Ej. Enzo Ramírez"
                            required
                        />

                        <TextField
                            label="Correo electrónico"
                            type="email"
                            value={formData.email}
                            onChange={(val) => setFormData((prev) => ({ ...prev, email: val }))}
                            placeholder="enzo@barberia.com"
                            required
                        />

                        <TextField
                            label="Teléfono"
                            type="tel"
                            value={formData.phone}
                            onChange={(val) => setFormData((prev) => ({ ...prev, phone: val }))}
                            placeholder="+54 9 11..."
                        />

                        <SelectField
                            label="Rol"
                            value={formData.role}
                            onChange={(val) => setFormData((prev) => ({ ...prev, role: val }))}
                            options={[
                                { value: 'barber', label: 'Barbero' },
                                { value: 'client', label: 'Cliente' },
                                { value: 'admin', label: 'Administrador' },
                            ]}
                            required
                        />

                        <SecretField
                            label={editingUsername ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                            value={formData.password}
                            onChange={(val) => setFormData((prev) => ({ ...prev, password: val }))}
                            required={!editingUsername}
                        />

                        <div className="sm:col-span-2 lg:col-span-3">
                            <TextField
                                label="Especialidades (separadas por coma)"
                                value={formData.specialties}
                                onChange={(val) => setFormData((prev) => ({ ...prev, specialties: val }))}
                                placeholder="Degradé / Fade, Diseño de Barba, Tijera"
                            />
                        </div>
                    </div>
                </Form>
            )}

            <section className="bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-subtle">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-smoke">
                        Cuentas Registradas ({list.length})
                    </h2>
                    <span className="text-xs text-muted">
                        Administración de barberos, clientes y staff
                    </span>
                </div>

                {list.length === 0 ? (
                    <div className="bg-onyx border border-dashed border-subtle rounded-xl p-10 text-center text-muted text-sm">
                        {loading ? 'Cargando usuarios...' : 'No hay usuarios registrados.'}
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border border-subtle">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Usuario</th>
                                    <th>Nombre completo</th>
                                    <th>Contacto</th>
                                    <th>Rol</th>
                                    <th>Especialidades</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {list.map((row) => {
                                    const roleInfo = roleLabels[row.role] || roleLabels.user;
                                    return (
                                        <tr key={row.username}>
                                            <td className="font-semibold text-smoke">{row.username}</td>
                                            <td className="text-smoke">{row.displayName || '-'}</td>
                                            <td>
                                                <div className="text-smoke">{row.email}</div>
                                                {row.phone && (
                                                    <div className="text-xs text-muted">{row.phone}</div>
                                                )}
                                            </td>
                                            <td>
                                                <span
                                                    className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-bold uppercase tracking-wider ${roleInfo.className}`}
                                                >
                                                    {roleInfo.label}
                                                </span>
                                            </td>
                                            <td className="text-xs text-muted">
                                                {row.specialties?.length > 0
                                                    ? row.specialties.join(', ')
                                                    : '—'}
                                            </td>
                                            <td>
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditForm(row)}
                                                        className="bg-onyx hover:bg-subtle text-smoke border border-subtle px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(row.username)}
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
                )}
            </section>
        </div>
    );
}