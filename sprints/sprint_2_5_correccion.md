# Sprint 2.5: Corrección de Flujo por Roles, Gestor de Stock/Ofertas y Vista Previa de Servicios

## Objetivo
Separar limpiamente la experiencia pública de la administrativa, implementar el **Gestor de Stock y Ofertas** para herramientas, añadir vista previa + URL de imagen en **Servicios** y garantizar la captura global de errores **404**.

---

## Parte 1: Navegación por Rol y Vista Previa en Servicios (Frontend)

### Reglas de Arquitectura
1. **Entorno Exclusivo para Admin/Barbero (`MainLayout.jsx`):**
   - Si el usuario logueado tiene rol `admin` o `barbero` y está dentro del panel interno, **ocultar `Header.jsx`** (la navbar pública con "Sobre Nosotros" y carrito). Su única navegación es el **Menú Interno lateral** (que incluye su perfil y botón de Cerrar Sesión abajo).
   - En el Menú Interno lateral:
     - **Turnos** (`/turnos`)
     - **Servicios** (`/servicios`)
     - **Gestor de Stock** (`/inventario` — reemplaza el link externo a `/catalogo` para no sacarlo del panel)
     - **Usuarios** (`/users` — solo `admin`)
     - **Ver Sitio Web** (`/` — abre la landing pública con la navbar normal para previsualizar como cliente; si un admin entra a `/`, mostrarle un pequeño botón flotante *"Volver al Panel"*).
2. **Enrutamiento 404 Global (`routes.jsx`):**
   - Verificar que `path="*"` esté al final del árbol principal de rutas (fuera de layouts restringidos) para que cualquier URL inválida en toda la aplicación renderice la vista personalizada `NotFound`.
3. **Servicios con Imagen y Vista Previa (`Services.jsx`):**
   - Agregar un input opcional para `image` / `imageUrl` (preparado para enlaces externos como Imgur/Cloudinary) en el formulario de creación/edición de servicios.
   - Mostrar a la derecha del formulario una **Vista Previa en vivo** de la tarjeta del servicio con el mismo estilo Dark Mode Editorial (`#1E1E1E`, borde `#2E2E32`, badge de duración en `#B45309`) de `Home.jsx`.

### Prompt 1 para Antigravity (Ejecutar primero)
> Ejecutá la **Parte 1 del Sprint 2.5** en el frontend de **Black Fade** (estética Dark Mode Editorial `#121212`, `#1E1E1E`, `#B45309`).
>
> **Reglas estrictas para ahorrar tokens:**
> 1. No leas `backend/`, `node_modules/` ni `package-lock.json`.
> 2. Leé únicamente: `@frontend/src/layouts/MainLayout.jsx`, `@frontend/src/components/Header.jsx`, `@frontend/src/routes.jsx`, `@frontend/src/pages/Services.jsx` y `@frontend/src/pages/Home.jsx`.
> 3. **En `MainLayout.jsx` y `Header.jsx`:** Cuando un usuario con rol `admin` o `barbero` navega dentro de `MainLayout.jsx`, ocultá por completo `Header.jsx` para que use exclusivamente el sidebar interno (`MENÚ INTERNO`). En ese sidebar, cambiá el enlace de Catálogo para que apunte a `/inventario` ("Gestor de Stock"), dejá "Ver Sitio Web" apuntando a `/` y agregá info del usuario + "Cerrar Sesión" al pie del sidebar. Si un `admin` o `barbero` visita `/` o `/catalogo`, mostrá una píldora discreta flotante abajo a la derecha: `"← Volver al Panel"` (`/turnos`).
> 4. **En `routes.jsx`:** Asegurate de que la ruta comodín `path="*"` renderice la página personalizada 404 desde cualquier nivel de ruta inválida.
> 5. **En `Services.jsx`:** Agregá un campo de texto para URL de imagen (`image`) en el formulario y renderizá al lado una tarjeta de **Vista Previa en tiempo real** idéntica a las tarjetas de servicios de `Home.jsx`.
> 6. No ejecutes comandos en terminal ni levantes servidores.
- Si es `barbero`, mostrar únicamente **Turnos** (`/turnos`) y **Ver Sitio Web** (`/`).
- Si es `admin`, mostrar **Turnos** (`/turnos`), **Servicios** (`/servicios`), **Gestor de Stock** (`/inventario`), **Usuarios** (`/users`) y **Ver Sitio Web** (`/`).
---

## Parte 2: Gestor de Stock y Sistema de Ofertas (Backend + Frontend)

### Reglas de Arquitectura
1. **Backend (`product_model.js` y `product_service.js`):**
   - Agregar el campo `discountPercentage: { type: Number, default: 0, min: 0, max: 99 }` al esquema `Product`.
   - Asegurar que `updateProduct` permita modificar `name`, `description`, `price`, `stock`, `image`, `category` y `discountPercentage`.
2. **Frontend — Gestor de Stock (`InventoryManager.jsx` en `/inventario`):**
   - Ruta protegida solo para `admin` (y lectura/stock para `barbero`) dentro de `MainLayout.jsx`.
   - Listado de herramientas con edición directa o modal rápido para cambiar: **URL de imagen** (con miniatura), **descripción**, **precio base**, **stock** y un **checkbox "En Oferta"** que despliega un input numérico para `% de descuento` y muestra en vivo el **precio final calculado**.
3. **Frontend — Visualización de Ofertas en Tienda (`ProductCard.jsx`):**
   - Si `product.discountPercentage > 0`:
     - Mostrar badge superior izquierdo en `#B45309`: `-${product.discountPercentage}% OFF`.
     - Calcular `finalPrice = Math.round(product.price * (1 - product.discountPercentage / 100))`.
     - Mostrar el precio original tachado en texto apagado (`line-through text-zinc-500 text-xs`) encima/al lado del nuevo precio rebajado en blanco/ámbar.

### Prompt 2 para Antigravity (Ejecutar en un chat limpio tras probar la Parte 1)
> Ejecutá la **Parte 2 del Sprint 2.5** (Gestor de Stock y Ofertas) en **Black Fade**, manteniendo la estética Dark Mode Editorial (`#121212`, `#1E1E1E`, `#B45309`).
>
> **Reglas estrictas para ahorrar tokens:**
> 1. No leas `node_modules/`, `package-lock.json` ni archivos de turnos/usuarios.
> 2. **Backend:** Leé `@backend/mongo_models/product_model.js` y `@backend/services/product_service.js`. Agregá `discountPercentage` (`Number`, default `0`, min `0`, max `99`) al modelo `Product` y asegurate de que el servicio permita crearlo y actualizarlo.
> 3. **Frontend:** Leé `@frontend/src/routes.jsx`, `@frontend/src/components/ProductCard.jsx` y `@frontend/src/services/useApi.jsx`.
> 4. Creá `@frontend/src/pages/InventoryManager.jsx` y registralo en `/inventario` (protegido para `admin` dentro de `MainLayout.jsx`). Debe permitir listar los productos de `GET /api/products`, crear nuevos y editar stock, precio base, descripción, URL de imagen y un checkbox **"En Oferta"** con porcentaje de descuento que muestre el precio final calculado antes de guardar (`PUT /api/products/:id`).
> 5. Actualizá `@frontend/src/components/ProductCard.jsx` para que, si `discountPercentage > 0`, muestre el badge `-{discountPercentage}% OFF`, el precio original tachado y el precio final con descuento aplicado.
> 6. No ejecutes comandos en terminal ni levantes servidores.
- Ruta `/inventario` protegida exclusivamente con `allowedRoles={['admin']}` (sin acceso para `barbero` ni `cliente`).

---

## Parte 3: Barra de Modo Vista Previa en Sitio Público para Admin/Barbero

### Reglas de Arquitectura
- **En `Header.jsx` (y eliminación de píldora flotante duplicada):**
  - Cuando un usuario autenticado con rol `admin` o `barbero` visita las rutas públicas (`/` o `/catalogo`), **reemplazar los enlaces centrales habituales** (`Inicio`, `Catálogo`, `Mis Turnos`, `Sobre Nosotros`) y el ícono de carrito por una barra de aviso clara:
    - Texto informativo sutil: *"Estás previsualizando el sitio público — Para gestionar tus turnos y herramientas, volvé al panel."*
    - Botón central destacado en `#B45309`: **"← Volver al Panel"** (navega a `/turnos`).
  - Mantener únicamente el logo `BF` a la izquierda y el menú de perfil/Cerrar Sesión a la derecha.
  - Eliminar la píldora flotante inferior `"← Volver al Panel"` en `Home.jsx` o `Catalog.jsx` para no duplicar la acción.

### Prompt 3 para Antigravity (Leer desde la línea 66 de `sprint_2_5_correccion.md`)
> Leé únicamente desde la línea 66 en adelante de `@Sprints/sprint_2_5_correccion.md` y ejecutá la **Parte 3** en el frontend de **Black Fade** (estética Dark Mode Editorial `#121212`, `#1E1E1E`, `#B45309`).
>
> **Reglas estrictas para ahorrar tokens:**
> 1. No leas `backend/`, `node_modules/` ni `package-lock.json`.
> 2. Leé únicamente `@frontend/src/components/Header.jsx`, `@frontend/src/pages/Home.jsx` y `@frontend/src/pages/Catalog.jsx`.
> 3. **En `Header.jsx`:** Si el usuario logueado tiene rol `admin` o `barbero`, reemplazá el menú central (`Inicio`, `Catálogo`, `Mis Turnos`, `Sobre Nosotros`) y el carrito por el mensaje *"Estás previsualizando el sitio público — Para gestionar turnos, volvé al panel"* acompañado de un botón central **"← Volver al Panel"** (`/turnos`) en `#B45309`. Conservá el logo `BF` a la izquierda y el perfil/Cerrar Sesión a la derecha.
> 4. **En `Home.jsx` y `Catalog.jsx`:** Eliminá cualquier botón o píldora flotante duplicada de `"Volver al Panel"` si existiera.
> 5. No ejecutes comandos en terminal ni levantes servidores.