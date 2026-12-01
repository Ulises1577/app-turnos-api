# AGENTS.md — Black Fade (Barbería, Peluquería y Tienda)

Monorepo compuesto por `frontend/`, `backend/` y una futura carpeta `mobile/`. Las reglas aquí definidas son obligatorias para optimizar el consumo de contexto y mantener consistencia visual y arquitectónica.

---

## 1. Identidad Visual y Sistema de Diseño (Frontend)

### Paleta de Colores (Regla estricta 60-30-10)
- **60% Principal (Fondos):** `#121212` (`onyx`) — Fondo base de todas las vistas.
- **30% Secundario (Contenedores):** `#1E1E1E` (`cartoon`) — Tarjetas, inputs, modales, footer y elementos en reposo.
- **10% Acentuación (CTAs y Estados Activos):** `#B45309` (`autumn`) / Hover: `#92400E` (`autumnHover`) — Botones principales, subrayados activos y etiquetas destacadas.
- **Tipografía y Bordes:** `#F4F4F5` (`smoke`) para texto principal, `#A1A1AA` (`muted`) para texto secundario y `#2E2E32` (`subtle`) para bordes finos (`1px`).

### Tipografías y Principios UX/UI
- **Encabezados y Marca (`BF`, títulos de sección):** `Syne` (Bold / ExtraBold).
- **Cuerpo, precios, formularios y horarios:** `Inter` (Regular / Medium / SemiBold).
- **Framework CSS:** Tailwind CSS + estilos personalizados mínimos en `frontend/src/index.css` (ej. máscaras SVG `#blackfade-chevron-clip` y animaciones `.landing-nav-link`).
- **Principio UX/UI:** Minimalismo funcional, jerarquía clara, cero ruido visual ni animaciones innecesarias.

---

## 2. Arquitectura del Frontend (`frontend/`)

Stack: **React + Vite**, **React Router**, **Tailwind CSS** y **Oxlint** (`.oxlintrc.json`).

```text
frontend/
├── public/                 # Favicons e íconos estáticos
├── src/
│   ├── assets/             # Imágenes y SVGs locales (cortes, local, logo)
│   ├── components/         # Componentes reutilizables de UI y formularios
│   │   ├── Field.jsx, Form.jsx, SecretField.jsx, SelectField.jsx, TextField.jsx
│   │   └── Header.jsx, Footer.jsx, Menu.jsx, MenuItem.jsx
│   ├── docs/               # Referencias visuales/HTML de diseño
│   ├── layouts/
│   │   └── MainLayout.jsx  # Layout base para vistas internas autenticadas
│   ├── pages/              # Vistas principales de la aplicación
│   │   ├── Home.jsx        # Landing page pública (Hero diagonal, Servicios, Nosotros, Equipo)
│   │   ├── Login.jsx       # Inicio de sesión y acceso al sistema
│   │   ├── Turnos.jsx      # Gestión y reserva de turnos
│   │   ├── Services.jsx    # Administración / vista de servicios
│   │   ├── About.jsx       # Información del local
│   │   ├── User.jsx        # Perfil de usuario
│   │   ├── Users.jsx       # Gestión de usuarios / barberos (Admin)
│   │   └── NotFound.jsx    # Página 404
│   ├── services/           # Hooks personalizados para comunicación con API y estado
│   │   ├── useApi.jsx      # Wrapper centralizado para peticiones HTTP
│   │   ├── useLogin.jsx    # Lógica de autenticación
│   │   └── useUser.jsx     # Gestión de sesión y datos del usuario actual
│   ├── App.jsx
│   ├── index.css           # Variables CSS (:root), clases de utilidad y animaciones
│   ├── main.jsx
│   └── routes.jsx          # Definición de rutas públicas y protegidas
├── index.html              # Importación de Google Fonts (Syne + Inter)
└── vite.config.js

Reglas de Código en Frontend

    Peticiones HTTP: Usar siempre el hook useApi (src/services/useApi.jsx) en lugar de fetch o axios sueltos dentro de los componentes.

    Autenticación y Sesión: Centralizar lógica de login y usuario mediante useLogin.jsx y useUser.jsx.

    Formularios: Reutilizar los componentes base de src/components/ (Form.jsx, Field.jsx, TextField.jsx, SelectField.jsx, SecretField.jsx) adaptando sus estilos a la paleta oscura (#1E1E1E, borde #2E2E32, focus #B45309).

    Idioma: Todo el texto visible para el usuario (UI, mensajes de error, labels) debe estar en español.

3. Arquitectura del Backend (backend/)

Stack: Node.js (ES Modules "type": "module"), Express 5, Mongoose 9 (MongoDB), bcrypt y Docker Compose.
Plaintext

backend/
├── api/                    # Enrutadores Express (capa HTTP)
│   ├── router.js           # Enrutador principal que agrupa las rutas
│   ├── appointment_router.js
│   ├── login_router.js
│   ├── service_router.js
│   └── user_router.js
├── middlewares/            # Middlewares de seguridad, roles, logs y errores
│   ├── check_autorization_middleware.js
│   ├── check_role_middleware.js
│   ├── error_middleware.js
│   └── log_middleware.js
├── mongo_models/           # Esquemas y modelos de Mongoose
│   ├── appointment_mongo.js
│   ├── service_mongo.js
│   ├── session_mongo.js
│   └── user_model.js
├── services/               # Lógica de negocio desacoplada de Express
│   ├── appointment_service.js
│   ├── login_service.js
│   ├── service_service.js
│   ├── session_service.js
│   └── user_service.js
├── mockups/                # Datos de prueba (user_mockups.js)
├── scripts/                # Scripts CLI (seed_admin.js -> `npm run seed`)
├── config.js               # Variables de entorno y configuración
├── dependencies.js         # Contenedor de inyección de dependencias
├── docker-compose.yml      # Contenedor de base de datos MongoDB
├── server.js               # Punto de entrada del servidor Express
└── test.http               # Colección de pruebas REST

Reglas de Código en Backend

    Convención de nombres: Todos los archivos nuevos deben seguir estrictamente snake_case con sufijo según su capa (_router.js, _service.js, _mongo.js, _middleware.js).

    Separación de responsabilidades: Los archivos en api/ solo manejan req, res y next; toda la lógica de negocio y validación de reglas va en services/, y las consultas a base de datos en mongo_models/.

    Inyección de dependencias y errores: Registrar nuevos servicios o modelos en dependencies.js y delegar excepciones mediante next(err) hacia error_middleware.js.

    Seguridad y sesiones: Proteger endpoints privados usando check_autorization_middleware.js y check_role_middleware.js (basado en session_mongo.js / session_service.js).

4. Protocolo de Trabajo para el Agente (Ahorro de Tokens)

    No explorar a ciegas: Usar las rutas exactas listadas arriba sin escanear el árbol de directorios completo.

    Edición quirúrgica: Modificar únicamente los archivos estrictamente necesarios para la tarea solicitada; no reescribir ni reformatear código no relacionado.

    Respetar contratos: Antes de crear endpoints o formularios nuevos (ej. Turnos.jsx o el futuro Catalogo.jsx), alinear los nombres de campos entre mongo_models/ y el frontend.