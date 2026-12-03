# Sprint 2.5: Pulido UX/UI, Eliminación de Navegación Redundante y Cierre de Home

## Objetivo
Cerrar visualmente la landing principal (`Home.jsx`), corregir el enlace de "Sobre Nosotros" en el Footer y eliminar la duplicación de menús en vistas internas (`MainLayout.jsx` + `Header.jsx`) diferenciando la experiencia de un `cliente` frente a un `admin` / `barbero`.

---

## 1. Diagnóstico de Problemas Detectados
1. **Landing (`Home.jsx`):**
   - El encabezado de la sección aún dice *"CATÁLOGO DE HERRAMIENTAS"* con el botón grande *"VER CATÁLOGO COMPLETO →"* centrado debajo de las tarjetas[cite: 12].
   - Debe pasar a llamarse **"HERRAMIENTAS DESTACADAS"** con un enlace discreto `Ver catálogo completo →` alineado a la derecha en la misma fila del título[cite: 7, 12].
2. **Footer (`Footer.jsx`):**
   - Falta el enlace directo hacia la sección o ruta **Sobre Nosotros** para mantener coherencia con la barra superior.
3. **Navegación Redundante en Vistas Internas (`Header.jsx` + `MainLayout.jsx`):**
   - Actualmente conviven el menú lateral (`MENÚ INTERNO`: Sitio Web, Turnos, Servicios, Catálogo, Cambiar cuenta) y el dropdown del usuario arriba a la derecha (`Mis Turnos`, `Servicios`, `Cerrar Sesión`)[cite: 13, 14].
   - Un usuario con rol `cliente` ve enlaces de gestión (`Servicios`) que no le corresponden[cite: 13].

---

## 2. Solución de Arquitectura UX/UI

### A. Simplificación de `Header.jsx` (Dropdown de Cuenta)
- El dropdown del avatar en `Header.jsx` queda exclusivamente para **identidad y sesión**:
  - Nombre de usuario + badge de rol (`CLIENTE`, `BARBERO`, `ADMIN`)[cite: 13].
  - Enlace **Mi Perfil** (`/user` — preparando el terreno para la futura mejora de datos de cuenta).
  - Botón **Cerrar Sesión** (eliminando el redundante *"Cambiar cuenta"* del sidebar)[cite: 13, 14].
- **Visibilidad por rol:** Si el usuario es `cliente`, **no** se muestra el enlace a `Servicios` ni paneles administrativos[cite: 13].

### B. Limpieza de `MainLayout.jsx` (Sidebar Inteligente por Rol)
- **Para rol `cliente`:** Se oculta el sidebar lateral izquierdo. El cliente navega limpiamente usando únicamente la barra superior unificada (`Inicio`, `Catálogo`, `Mis Turnos`, `Sobre Nosotros` + Carrito + Perfil), aprovechando el 100% del ancho de pantalla para agendar o ver sus turnos[cite: 14].
- **Para roles `admin` y `barbero`:** Se mantiene el sidebar compacto solo con sus herramientas de gestión interna (`Turnos`, `Servicios`, `Inventario / Productos`, `Usuarios` solo para admin), sin repetir `Sitio Web` (ya existe el logo `BF` e `Inicio`) ni `Cambiar cuenta` (ya está en el dropdown superior)[cite: 14].

### C. Cierre de `Home.jsx` y `Footer.jsx`
- En `Home.jsx`: Cambiar el título de la sección de productos a **HERRAMIENTAS DESTACADAS**, ubicar `Ver catálogo completo →` (enlace a `/catalogo`) a la derecha del título, y quitar el botón grande inferior[cite: 7, 12].
- En `Footer.jsx`: Agregar el link **Sobre Nosotros** apuntando a la misma ruta/ancla que `Header.jsx`.

---

## 3. Prompt Quirúrgico para Antigravity (Mínimo Consumo de Tokens)

> Ejecutá el **Sprint 2.5 (Pulido UX/UI)** en el frontend de **Black Fade**, respetando la paleta Dark Mode Editorial (`#121212` `onyx`, `#1E1E1E` `cartoon`, `#B45309` `autumn`, borde `#2E2E32` `subtle`, tipografías `Syne` e `Inter`).
>
> **Reglas estrictas para ahorrar tokens:**
> 1. No leas `backend/`, `node_modules/`, `package-lock.json` ni ningún archivo fuera de los 4 listados abajo.
> 2. Leé únicamente: `@frontend/src/pages/Home.jsx`, `@frontend/src/components/Footer.jsx`, `@frontend/src/components/Header.jsx` y `@frontend/src/layouts/MainLayout.jsx`.
> 3. **En `Home.jsx`:** Renombrá la sección de productos a **HERRAMIENTAS DESTACADAS** (`EQUIPAMIENTO PROFESIONAL` arriba). Poné el enlace `Ver catálogo completo →` (navegando a `/catalogo`) pequeño y alineado a la derecha en la misma línea del título, y eliminá el botón naranja grande debajo de las tarjetas.
> 4. **En `Footer.jsx`:** Agregá el enlace **Sobre Nosotros** apuntando al mismo destino que en `Header.jsx`.
> 5. **En `Header.jsx`:** Limpiá el menú desplegable del usuario logueado para que muestre solo: nombre + badge de rol, enlace a **Mi Perfil** (`/user`) y **Cerrar Sesión**. Quitá `Mis Turnos` y `Servicios` del dropdown para evitar duplicados.
> 6. **En `MainLayout.jsx`:** Si el usuario logueado tiene rol `cliente`, ocultá por completo el sidebar lateral (`MENÚ INTERNO`) para que navegue solo con `Header.jsx`. Si es `admin` o `barbero`, dejá el sidebar sin los botones redundantes `Sitio Web` y `Cambiar cuenta`.
> 7. No ejecutes comandos en terminal ni levantes servidores.