# Propuesta de Negocio y Especificación del Sistema: Gestión de Turnos para Barberías y Peluquerías

## 1. Visión y Propuesta de Valor
* **Problema:** En el rubro de barberías y peluquerías, la gestión de turnos suele ser caótica (mensajes dispersos por WhatsApp, registros en papel, cancelaciones a último momento sin aviso y falta de control de ingresos para el dueño del local).
* **Solución:** Una plataforma integral que conecta en tiempo real al **cliente**, al **profesional (barbero/estilista)** y al **administrador (dueño del local)**, optimizando tiempos de espera, aumentando la fidelidad y centralizando la administración del salón.
* **Modelo Operativo:**
  * Pagos presenciales (en el local), evitando complejidades innecesarias de pasarelas de pago digitales.
  * Duración de turnos estandarizada (bloques de 30 a 60 minutos según el servicio solicitado).

---

## 2. Definición de Roles y Permisos

### A. Cliente (`client`)
* **Registro y Acceso:** Registro público abierto con nombre, email, contraseña y teléfono.
* **Reserva de Turnos:**
  * Selección del servicio deseado (con precio y duración visible).
  * Selección del profesional de preferencia.
  * Elección de fecha y horario disponible en base a la agenda del profesional.
* **Historial y Calificación:**
  * Visualización de sus turnos pasados y próximos.
  * Posibilidad de cancelar turnos con antelación.
  * Pantalla de valoración (1 a 5 estrellas y reseña) una vez que el turno haya sido marcado como completado (`completed`).

### B. Profesional / Barbero (`barber`)
* **Acceso:** Cuenta creada o habilitada por el Administrador (no registro libre).
* **Gestión de Agenda:**
  * Definición de franjas horarias y días laborales de disponibilidad.
  * Vista cronológica de los turnos asignados del día y de la semana.
* **Atención y Ficha del Cliente:**
  * Acceso a los datos de contacto del cliente y servicio a realizar.
  * Potestad exclusiva de cambiar el estado del turno a `completed` (asistió) o `cancelled` (no asistió).
  * Campo de notas u observaciones técnicas de corte (ej: "Degradé 0.5 a los laterales, tijera en cúspide").
  * Botón directo para contactar al cliente vía enlace de WhatsApp (`wa.me`) con mensaje predefinido en caso de demora o aviso.

### C. Administrador / Dueño del Local (`admin`)
* **Control Centralizado:**
  * Gestión de usuarios: alta, baja y activación de profesionales.
  * Catálogo de Servicios y Precios: creación y edición de servicios (nombre, descripción, duración estimada y precio en pesos).
* **Métricas y Panel de Control:**
  * Tarjetas de resumen del día: total de turnos del día, distribución por profesional.
  * Estimación de ingresos: suma del valor de los turnos completados en el período.
  * Nivel de satisfacción: promedio de calificaciones por profesional y del local.
* **Fidelización de Clientes:**
  * Detección de clientes frecuentes para enviarles promociones o descuentos especiales vía WhatsApp.

---

## 3. Estados y Ciclo de Vida del Turno (`Appointment`)

```
[ pending ] ──(confirmación del profesional/sistema)──> [ confirmed ]
     │                                                         │
     ├──(cancelación cliente/profesional)──> [ cancelled ]     ├──(cliente asiste al local)──> [ completed ]
                                                                                                    │
                                                                                             (habilita review)
```

1. **`pending`**: Turno solicitado por el cliente, a la espera de confirmación o asignación.
2. **`confirmed`**: Turno agendado en la franja horaria correspondiente.
3. **`completed`**: El cliente asistió, recibió el servicio y pagó en el local (marcado por el barbero). Dispara la posibilidad de que el cliente califique el servicio.
4. **`cancelled`**: El turno fue cancelado previamente o el cliente no se presentó.

---

## 4. Adaptaciones en el Modelo de Datos (MongoDB)

### Colección: `users`
* `displayName`: Nombre completo visible.
* `username`: Identificador único.
* `email`: Correo electrónico.
* `password`: Hash bcrypt.
* `phone`: Teléfono de contacto (clave para enlaces de WhatsApp).
* `role`: `'client' | 'barber' | 'admin'`.
* `workingHours`: (Opcional, para barberos) Días y horarios de atención disponibles.

### Colección: `appointments`
* `clientId`: Referencia (`ObjectId`) a `users`.
* `clientName`: Nombre del cliente (por redundancia rápida).
* `barberId`: Referencia (`ObjectId`) a `users` (profesional asignado).
* `service`: Nombre o referencia del servicio contratado.
* `price`: Precio convenido para el servicio.
* `date`: Fecha y hora de inicio de la cita.
* `status`: `'pending' | 'confirmed' | 'completed' | 'cancelled'`.
* `notes`: Observaciones del corte o servicio cargadas por el profesional.
* `rating`: Calificación opcional (1 a 5) y reseña cargada por el cliente posterior al servicio.

### Colección: `services` (Recomendada para normalizar el catálogo)
* `name`: Nombre del servicio (ej. "Corte Clásico", "Corte + Barba").
* `durationMinutes`: Duración estimada (ej. 30, 45, 60 min).
* `price`: Valor monetario.
* `description`: Detalle opcional.

---

## 5. Decisiones de Alcance y Arquitectura (Scope)
* **Pagos:** Presenciales (Efectivo/Transferencia/Tarjeta en mostrador). No se integran pasarelas de pago online para mantener el foco en la sincronización de agenda y experiencia de usuario.
* **Notificaciones:** Integración rápida mediante enlaces `wa.me` preformateados, evitando dependencias de APIs pagas o que expiren.
* **Seguridad Actual:** Autenticación por JWT, hashing de contraseñas con bcrypt, políticas de CORS y manejo centralizado de errores.