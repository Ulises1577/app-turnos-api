import { useState, useEffect, useCallback } from 'react';
import useApi from '../services/useApi';

export default function Services() {
    const { getJson, postJson, deleteJson, currentUser } = useApi();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [newService, setNewService] = useState({
        name: '',
        description: '',
        price: '',
        durationMinutes: 45
    });

    const fetchServices = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const data = await getJson('/services');
            setServices(data || []);
        } catch (err) {
            setErrorMsg(err.message || 'Error al cargar servicios');
        } finally {
            setLoading(false);
        }
    }, [getJson]);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    async function handleCreateService(e) {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        try {
            await postJson('/services', {
                ...newService,
                price: Number(newService.price),
                durationMinutes: Number(newService.durationMinutes)
            });
            setSuccessMsg('Servicio creado con éxito.');
            setNewService({ name: '', description: '', price: '', durationMinutes: 45 });
            fetchServices();
        } catch (err) {
            setErrorMsg(err.message || 'Error al crear servicio');
        }
    }

    async function handleDeleteService(id) {
        if (!window.confirm('¿Seguro que deseas eliminar este servicio?')) return;
        try {
            await deleteJson(`/services/${id}`);
            setSuccessMsg('Servicio eliminado.');
            fetchServices();
        } catch (err) {
            setErrorMsg(err.message || 'Error al eliminar');
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <span className="block text-xs font-bold uppercase tracking-widest text-autumn mb-1">
                        Catálogo de Salón
                    </span>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-smoke">
                        Servicios y Precios
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={fetchServices}
                    disabled={loading}
                    className="self-start sm:self-auto bg-cartoon hover:bg-onyx disabled:opacity-50 text-smoke border border-subtle hover:border-autumn text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                    {loading ? 'Actualizando...' : 'Actualizar lista'}
                </button>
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

            {/* Formulario solo para Admin */}
            {currentUser?.role === 'admin' && (
                <section className="bg-cartoon border border-subtle rounded-2xl p-6 sm:p-8">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-smoke pb-4 mb-6 border-b border-subtle">
                        Agregar Nuevo Servicio
                    </h2>

                    <form onSubmit={handleCreateService} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            <div>
                                <label
                                    htmlFor="service-name"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Nombre
                                </label>
                                <input
                                    id="service-name"
                                    type="text"
                                    placeholder="Ej. Tintura o Alisado"
                                    value={newService.name}
                                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                                    required
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="service-price"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Precio ($)
                                </label>
                                <input
                                    id="service-price"
                                    type="number"
                                    placeholder="8000"
                                    value={newService.price}
                                    onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                                    required
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="service-duration"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Duración (minutos)
                                </label>
                                <input
                                    id="service-duration"
                                    type="number"
                                    value={newService.durationMinutes}
                                    onChange={(e) =>
                                        setNewService({ ...newService, durationMinutes: e.target.value })
                                    }
                                    required
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label
                                    htmlFor="service-description"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2"
                                >
                                    Descripción
                                </label>
                                <input
                                    id="service-description"
                                    type="text"
                                    placeholder="Detalles del servicio..."
                                    value={newService.description}
                                    onChange={(e) =>
                                        setNewService({ ...newService, description: e.target.value })
                                    }
                                    className="w-full bg-onyx border border-subtle focus:border-autumn rounded-lg px-4 py-3 text-sm text-smoke placeholder:text-muted/40 focus:outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-subtle flex justify-end">
                            <button
                                type="submit"
                                className="bg-autumn hover:bg-autumnHover text-smoke font-bold text-xs uppercase tracking-[0.12em] px-6 py-3.5 rounded-lg transition-all shadow-lg shadow-autumn/20 cursor-pointer"
                            >
                                Guardar Servicio
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* Listado de Servicios */}
            {services.length === 0 ? (
                <div className="bg-cartoon border border-dashed border-subtle rounded-2xl p-10 text-center text-muted text-sm">
                    {loading ? 'Cargando servicios...' : 'No hay servicios registrados en este momento.'}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {services.map((s) => (
                        <div
                            key={s._id}
                            className="bg-cartoon border border-subtle hover:border-autumn rounded-xl p-5 flex flex-col justify-between transition-all"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-2">
                                    <h3 className="font-display font-bold text-lg text-smoke">{s.name}</h3>
                                    <span className="text-xs font-bold text-amber-500 bg-autumn/15 border border-autumn/40 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                                        {s.durationMinutes} min
                                    </span>
                                </div>
                                <p className="text-muted text-sm leading-relaxed mb-5">
                                    {s.description || 'Sin descripción detallada.'}
                                </p>
                            </div>

                            <div className="pt-3 border-t border-subtle flex items-center justify-between gap-3">
                                <span className="font-extrabold text-xl text-smoke">${s.price}</span>

                                {currentUser?.role === 'admin' && (
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteService(s._id)}
                                        className="bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Eliminar
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
