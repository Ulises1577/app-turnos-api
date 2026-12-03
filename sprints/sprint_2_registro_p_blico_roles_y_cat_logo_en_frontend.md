# Sprint 2 (Días 2 y 3): Registro Público, Control de Acceso por Roles y Catálogo de Herramientas

**Proyecto:** Black Fade — Barbería, Peluquería y Tienda Oficial de Herramientas  
**Stack:** React + Vite + React Router + Tailwind CSS v4 (Frontend) / Express v5 + Mongoose + bcrypt (Backend)  
**Referencias Académicas Aplicadas:** Sprint 5 (Llamadas API desde React con `useEffect`, UI de registro de usuarios conectada al backend, React Router DOM) y Sprint 7 & 8 (Ciclo de vida completo de usuario con registro/login, componente `<ProtectedRoute>`, cabecera `Authorization: Bearer <token>`).

---

## 1. Objetivos del Sprint 2

1. **Registro Público Seguro (`POST /register`):** Permitir que nuevos clientes creen su cuenta desde la web, asegurando en el backend el hasheo de contraseñas con `bcrypt` y forzando el rol de `cliente` para evitar escalada de privilegios.
2. **Protección de Rutas por Rol (`<ProtectedRoute>`):** Blindar las vistas internas y de administración (`/users`, `/services`, `/turnos`) según el estado de sesión y los roles permitidos (`admin`, `barbero`, `cliente`).
3. **Vista de Registro (`Register.jsx`):** Construir el formulario de alta de usuario manteniendo la coherencia visual *split-screen* de `Login.jsx` y reutilizando los componentes de formulario (`Form`, `TextField`, `SecretField`) y `useApi.jsx`.
4. **Catálogo Público de Herramientas (`Catalog.jsx` + Vista Previa en `Home.jsx`):** Consumir `GET /api/products`, filtrar por categoría o búsqueda y mostrar tarjetas con badges dinámicos de stock siguiendo estrictamente el sistema de diseño Dark Mode Editorial.

---

## 2. Sistema de Diseño a Respetar (Regla 60-30-10)

* **60% Base (`onyx`):** `#121212` para el fondo principal de la vista `/catalogo`.
* **30% Superficies (`cartoon`):** `#1E1E1E` para tarjetas de herramientas (`ProductCard`), barra de filtros y paneles de formulario.
* **10% Acentuación (`autumn`):** `#B45309` (hover `#92400E`) para botones principales (*"Agregar al carrito"*, *"Crear cuenta"*), filtros activos y alertas de stock bajo.
* **Bordes y Tipografía:** Bordes `#2E2E32` (`subtle`), textos `#F4F4F5` (`smoke`) y `#A1A1AA` (`muted`). Títulos en `Syne` (Bold/ExtraBold) y precios/descripciones/formularios en `Inter`.

---

## 3. Paso 1: Backend — Registro Público (`POST /register`)

### 3.1 Lógica en `backend/services/user_service.js`
Agregar un método `registerPublic(userData)` (o adaptar `create`) que:
1. Verifique que el email o username no esté registrado previamente (lanzando error `409 Conflict` si ya existe).
2. Hashee la contraseña utilizando `bcrypt.hash(password, 10)`.
3. **Fuerce el rol por defecto** (`role: 'cliente'` o el valor correspondiente en `user_model.js`), sobrescribiendo cualquier campo `role` que pueda venir en `userData`.

### 3.2 Ruta en `backend/api/user_router.js` (o `login_router.js`)
Exponer `POST /register` **sin** `checkAuthorization` ni `checkRole`:

```javascript
router.post('/register', async (req, res, next) => {
  try {
    const newUser = await userService.registerPublic(req.body);
    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    next(error);
  }
});
```

### 3.3 Actualización en `backend/docs/swagger.yaml`
Documentar `POST /register` bajo el tag `Auth / Users` especificando los campos requeridos (`name`, `email`, `password`) y las respuestas `201 Created` y `409 Conflict`.

---

## 4. Paso 2: Frontend — `<ProtectedRoute>` y `Register.jsx`

### 4.1 Componente `frontend/src/components/ProtectedRoute.jsx`
Controla el acceso a las rutas privadas utilizando el estado de sesión de `useUser.jsx`:

```jsx
import { Navigate, Outlet } from 'react-router-dom';
import { useUser } from '../services/useUser';

export function ProtectedRoute({ allowedRoles = [] }) {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-[#A1A1AA]">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
```

### 4.2 Configuración en `frontend/src/routes.jsx`
* **Rutas Públicas:** `/`, `/catalogo`, `/about`, `/login`, `/register`.
* **Rutas Protegidas (cualquier usuario logueado):** `/turnos`, `/perfil` (`User.jsx`).
* **Rutas Protegidas por Rol (`allowedRoles={['admin']}`):** `/users` (`Users.jsx`), `/services` (`Services.jsx`).

### 4.3 Vista `frontend/src/pages/Register.jsx`
* Replicar la estructura visual *split-screen* de `Login.jsx` (imagen editorial de Black Fade en un panel y formulario sobre `#121212` / `#1E1E1E` en el otro).
* Campos del formulario: Nombre completo, Email, Contraseña (`SecretField`) y Confirmar Contraseña.
* Validar en cliente que ambas contraseñas coincidan antes de disparar `POST /register` mediante `useApi.jsx`.
* Mostrar notificación de éxito y redirigir a `/login`, incluyendo enlaces cruzados entre `/login` y `/register`.

---

## 5. Paso 3: Frontend — Catálogo Público de Herramientas

### 5.1 Componente `frontend/src/components/ProductCard.jsx`
Tarjeta individual para cada herramienta de barbería:
* **Imagen:** Contenedor con relación `aspect-square` y `object-cover` sobre fondo `#121212`.
* **Badge de Stock (esquina superior):**
  * `stock > 3`: *"Disponible"* (fondo `#121212/80`, texto `#F4F4F5`, borde `#2E2E32`).
  * `1 <= stock <= 3`: *"¡Últimas {stock}!"* (fondo `#B45309`, texto `#F4F4F5`).
  * `stock === 0`: *"Agotado"* (fondo `#2E2E32`, texto `#A1A1AA`).
* **Contenido:** Marca + Categoría en `text-xs uppercase tracking-wider text-[#A1A1AA]`, nombre en `font-['Syne'] font-bold text-lg text-[#F4F4F5]`, descripción breve de 2 líneas (`line-clamp-2`) y precio formateado en ARS (`$ 245.000`).
* **Acción:** Botón ancho completo en `bg-[#B45309] hover:bg-[#92400E]` con texto *"Agregar al carrito"* (deshabilitado con `opacity-50 cursor-not-allowed` si `stock === 0`). Recibe la prop `onAddToCart(product)` lista para conectarse al carrito en el Sprint 3.

### 5.2 Vista `frontend/src/pages/Catalog.jsx`
* **Encabezado Editorial:** Título en `Syne` (*"Herramientas Profesionales"*) y subtítulo explicativo.
* **Barra de Controles:**
  * Pestañas/Pills de filtro por categoría: `Todas`, `Máquinas`, `Patilleras`, `Tijeras`, `Afeitado`, `Insumos`, `Accesorios`.
  * Input de búsqueda por nombre o marca (`bg-[#1E1E1E] border-[#2E2E32] focus:border-[#B45309]`).
* **Grilla Responsiva:** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`.
* **Estados de UI:** Skeletons/loader mientras carga `GET /api/products` y estado vacío limpio si ningún producto coincide con el filtro.

### 5.3 Integración en Navegación y `Home.jsx`
* En `HeroSection.jsx` (y `Header.jsx` / `Menu.jsx`), agregar el enlace **Catálogo** apuntando a `/catalogo`.
* En `Home.jsx`, incluir una sección **Tienda Oficial** mostrando las primeras 4 herramientas destacadas desde la API y un botón *"Ver catálogo completo"* hacia `/catalogo`.

---

## 6. Prompt Quirúrgico para Antigravity (Ahorro de Tokens)

Copiá y pegá este bloque en un chat nuevo de Antigravity para ejecutar este sprint:

> Implementá el **Sprint 2** según `@Sprints/sprint_2_auth_y_catalogo.md`, respetando estrictamente la arquitectura actual y el sistema de diseño Dark Mode Editorial (`#121212`, `#1E1E1E`, `#B45309`, borde `#2E2E32`, tipografías `Syne` e `Inter`).
>
> **Reglas estrictas para ahorrar contexto:**
> 1. No leas `node_modules/`, `package-lock.json` ni archivos no relacionados como `Turnos.jsx` o `About.jsx`.
> 2. **Backend:** Leé únicamente `@backend/mongo_models/user_model.js`, `@backend/services/user_service.js`, `@backend/api/user_router.js` y `@backend/docs/swagger.yaml`. Agregá `POST /register` forzando el rol de cliente y hasheando la contraseña con `bcrypt`, y documentalo en `swagger.yaml`.
> 3. **Frontend Auth/Rutas:** Leé `@frontend/src/routes.jsx`, `@frontend/src/pages/Login.jsx`, `@frontend/src/services/useApi.jsx` y `@frontend/src/services/useUser.jsx`. Creá `@frontend/src/components/ProtectedRoute.jsx` y `@frontend/src/pages/Register.jsx` (misma estética split-screen y componentes de formulario que `Login.jsx`), y actualizá `routes.jsx` y los enlaces entre Login y Register.
> 4. **Frontend Catálogo:** Leé `@frontend/src/pages/Home.jsx` y `@frontend/src/components/HeroSection.jsx`. Creá `@frontend/src/components/ProductCard.jsx` y `@frontend/src/pages/Catalog.jsx` consumiendo `GET /api/products` vía `useApi.jsx`, con filtro por categoría, buscador, badges dinámicos de stock y prop `onAddToCart`. Enlazá `/catalogo` en la navegación y agregá una vista previa de productos destacados en `Home.jsx`.
> 5. No levantes servidores ni ejecutes comandos de instalación en terminal.

---

## 7. Criterios de Aceptación del Sprint 2

* [ ] Un visitante puede registrarse desde `/register` y su usuario se guarda en Atlas con contraseña encriptada y rol `cliente`.
* [ ] Intentar acceder a `/users` sin iniciar sesión redirige a `/login`; hacerlo con rol `cliente` redirige a `/`.
* [ ] La ruta `/catalogo` muestra las 5 herramientas cargadas en Atlas con sus imágenes, precios, filtros por categoría y badges de stock funcionando.
* [ ] `Home.jsx` exhibe la vista previa de herramientas y permite navegar hacia `/catalogo`.