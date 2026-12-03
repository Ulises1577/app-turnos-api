# Sprint 1 (Día 1): Migración a MongoDB Atlas y API CRUD de Herramientas (`Product`)

**Proyecto:** Black Fade — Barbería, Peluquería y Tienda Oficial de Herramientas  
**Stack:** Node.js + Express v5 (ES Modules) + Mongoose v9 + MongoDB Atlas  
**Referencias Académicas Aplicadas:** Sprint 6 (Bases de datos NoSQL, configuración de MongoDB Atlas, definición de esquemas y validación con Mongoose, operaciones CRUD) y Sprint 8 (Manejo de secretos como variables de entorno).

---

## 1. Objetivos del Sprint 1

1. **Centralizar la Base de Datos en la Nube:** Migrar de la instancia local/Docker hacia un cluster gratuito (`M0 Sandbox`) en **MongoDB Atlas** para garantizar que todos los administradores y barberos compartan el mismo inventario en tiempo real.
2. **Asegurar Credenciales:** Extraer la cadena de conexión (`MONGO_URI`) a variables de entorno (`.env`) y verificar que `.gitignore` proteja las credenciales.
3. **Implementar el Módulo `Product` (Herramientas):** Respetar estrictamente la arquitectura en capas existente del proyecto (`mongo_models/` $\rightarrow$ `services/` $\rightarrow$ `api/` $\rightarrow$ `dependencies.js`).
4. **Control de Acceso por Roles (RBAC):** Permitir lectura pública del catálogo (`GET`) y restringir creación, edición y borrado (`POST`, `PUT`, `DELETE`) exclusivamente al rol `admin`.
5. **Poblado Inicial de Datos (`Seed`):** Crear un script `scripts/seed_products.js` para cargar el catálogo base de herramientas profesionales.

---

## 2. Paso 1: Configuración de MongoDB Atlas y Variables de Entorno

### 2.1 Creación del Cluster en Atlas
1. Ingresar a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) e iniciar sesión.
2. Crear un cluster gratuito (**M0 Free**), seleccionando la región más cercana (ej. `sa-east-1` São Paulo).
3. En **Security $\rightarrow$ Database Access**:
   - Crear un usuario de base de datos (ej. `blackfade_admin`) con permisos de *Read and write to any database*.
   - Guardar la contraseña generada (evitar caracteres especiales como `@`, `:`, `/` o codificarlos en URL).
4. En **Security $\rightarrow$ Network Access**:
   - Agregar la IP `0.0.0.0/0` (*Allow Access from Anywhere*) para evitar bloqueos cuando el profesor o vos prueben desde distintas redes.
5. En **Database $\rightarrow$ Connect $\rightarrow$ Drivers (Node.js)**:
   - Copiar el *Connection String* y agregar el nombre de la base de datos antes del `?` (ej. `/black_fade`):
     ```text
     mongodb+srv://blackfade_admin:<PASSWORD>@cluster0.xxxxx.mongodb.net/black_fade?retryWrites=true&w=majority
     ```

### 2.2 Configuración en `backend/.env` y `backend/config.js`
Crear o actualizar `backend/.env` (verificando que `.env` esté listado en `backend/.gitignore`):

```env
PORT=3000
MONGO_URI=mongodb+srv://blackfade_admin:TU_PASSWORD@cluster0.xxxxx.mongodb.net/black_fade?retryWrites=true&w=majority
```

En `backend/config.js` (asegurando que cargue variables de entorno o `process.env`):
> **Nota:** Node.js v20.6+ soporta cargar archivos `.env` de forma nativa con `node --env-file=.env server.js`, o podés instalar `dotenv` (`npm i dotenv`) e importarlo al inicio de `config.js`.

```javascript
import 'dotenv/config'; // Opcional si usás --env-file=.env en package.json

export const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/black_fade',
};
```

---

## 3. Paso 2: Capa de Datos — `backend/mongo_models/product_mongo.js`

Siguiendo el estándar de `service_mongo.js` y `appointment_mongo.js`, definimos el esquema con validaciones estrictas de Mongoose para evitar datos corruptos o precios/stocks negativos.

### Campos del Modelo `Product`
| Campo | Tipo | Validación / Detalle |
| :--- | :--- | :--- |
| `name` | `String` | Requerido, `trim: true`, mínimo 3 caracteres (ej. `"Wahl Magic Clip Cordless"`). |
| `brand` | `String` | Requerido, `trim: true` (ej. `"Wahl"`, `"BabylissPRO"`, `"Andis"`). |
| `category` | `String` | `enum`: `['maquinas', 'patilleras', 'tijeras', 'afeitado', 'insumos', 'accesorios']`. |
| `description` | `String` | Requerido, descripción técnica de la herramienta. |
| `price` | `Number` | Requerido, `min: 0` (precio en ARS). |
| `stock` | `Number` | Requerido, `min: 0`, `default: 0`. |
| `imageUrl` | `String` | Requerido (ruta relativa `/products/...` o URL externa `https://...`). |
| `isActive` | `Boolean` | `default: true` (permite ocultar productos discontinuados sin romper historial de órdenes). |

```javascript
// backend/mongo_models/product_mongo.js
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre de la herramienta es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
    },
    brand: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      enum: {
        values: ['maquinas', 'patilleras', 'tijeras', 'afeitado', 'insumos', 'accesorios'],
        message: 'Categoría no válida: {VALUE}',
      },
    },
    description: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    stock: {
      type: Number,
      required: [true, 'El stock es obligatorio'],
      min: [0, 'El stock no puede ser negativo'],
      default: 0,
    },
    imageUrl: {
      type: String,
      required: [true, 'La imagen del producto es obligatoria'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Genera automáticamente createdAt y updatedAt
  }
);

export const ProductModel = mongoose.model('Product', productSchema);
```

---

## 4. Paso 3: Capa de Lógica de Negocio — `backend/services/product_service.js`

Esta capa encapsula todas las consultas a Mongoose y lanza errores semánticos que luego captura `error_middleware.js`. Incluye soporte para filtros por categoría, búsqueda por texto y filtro de productos activos.

```javascript
// backend/services/product_service.js
export class ProductService {
  constructor(productModel) {
    this.productModel = productModel;
  }

  /**
   * Obtiene el listado de herramientas con filtros opcionales.
   * @param {Object} filters - { category, search, includeInactive }
   */
  async getAll({ category, search, includeInactive = false } = {}) {
    const query = {};

    if (!includeInactive) {
      query.isActive = true;
    }

    if (category && category !== 'todas') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    return await this.productModel.find(query).sort({ createdAt: -1 });
  }

  /**
   * Obtiene una herramienta por su ID.
   */
  async getById(id) {
    const product = await this.productModel.findById(id);
    if (!product) {
      const error = new Error('Herramienta no encontrada');
      error.status = 404;
      throw error;
    }
    return product;
  }

  /**
   * Crea una nueva herramienta en el catálogo.
   */
  async create(data) {
    const newProduct = new this.productModel(data);
    return await newProduct.save();
  }

  /**
   * Actualiza los datos o stock de una herramienta existente.
   */
  async update(id, data) {
    const updated = await this.productModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      const error = new Error('Herramienta no encontrada para actualizar');
      error.status = 404;
      throw error;
    }

    return updated;
  }

  /**
   * Elimina una herramienta por ID.
   */
  async delete(id) {
    const deleted = await this.productModel.findByIdAndDelete(id);
    if (!deleted) {
      const error = new Error('Herramienta no encontrada para eliminar');
      error.status = 404;
      throw error;
    }
    return deleted;
  }
}
```

---

## 5. Paso 4: Capa de Enrutamiento HTTP — `backend/api/product_router.js`

Conectamos los endpoints REST aplicando los middlewares de autenticación (`check_autorization_middleware.js`) y autorización por rol (`check_role_middleware.js`) únicamente en las operaciones de escritura.

### Contrato de Endpoints (`/api/products`)
- `GET /api/products` — Público. Soporta query params: `?category=maquinas&search=wahl`.
- `GET /api/products/:id` — Público. Devuelve el detalle de una herramienta.
- `POST /api/products` — Protegido (`admin`). Crea una nueva herramienta.
- `PUT /api/products/:id` — Protegido (`admin`). Edita datos o ajusta stock manualmente.
- `DELETE /api/products/:id` — Protegido (`admin`). Elimina un producto del catálogo.

```javascript
// backend/api/product_router.js
import { Router } from 'express';

export function createProductRouter({ productService, checkAuthorization, checkRole }) {
  const router = Router();

  // Lectura pública para la tienda y landing page
  router.get('/', async (req, res, next) => {
    try {
      const { category, search, includeInactive } = req.query;
      const products = await productService.getAll({
        category,
        search,
        includeInactive: includeInactive === 'true',
      });
      res.json(products);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const product = await productService.getById(req.params.id);
      res.json(product);
    } catch (error) {
      next(error);
    }
  });

  // Escritura restringida a rol 'admin'
  router.post(
    '/',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        const created = await productService.create(req.body);
        res.status(201).json(created);
      } catch (error) {
        next(error);
      }
    }
  );

  router.put(
    '/:id',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        const updated = await productService.update(req.params.id, req.body);
        res.json(updated);
      } catch (error) {
        next(error);
      }
    }
  );

  router.delete(
    '/:id',
    checkAuthorization,
    checkRole(['admin']),
    async (req, res, next) => {
      try {
        await productService.delete(req.params.id);
        res.json({ message: 'Herramienta eliminada correctamente' });
      } catch (error) {
        next(error);
      }
    }
  );

  return router;
}
```

---

## 6. Paso 5: Inyección de Dependencias y Registro de Rutas

### 6.1 En `backend/dependencies.js`
Instanciar `ProductService` inyectándole `ProductModel` junto al resto de los servicios del contenedor:

```javascript
import { ProductModel } from './mongo_models/product_mongo.js';
import { ProductService } from './services/product_service.js';

// Dentro de la inicialización de dependencias:
const productService = new ProductService(ProductModel);
```

### 6.2 En `backend/api/router.js`
Montar el router bajo el prefijo `/products`:

```javascript
import { createProductRouter } from './product_router.js';

// Dentro del router principal:
apiRouter.use(
  '/products',
  createProductRouter({
    productService: dependencies.productService,
    checkAuthorization,
    checkRole,
  })
);
```

---

## 7. Paso 6: Script de Carga Inicial — `backend/scripts/seed_products.js`

Siguiendo el patrón de `scripts/seed_admin.js`, este script permite poblar la base de datos en Atlas con herramientas reales de barbería para probar el catálogo de inmediato.

```javascript
// backend/scripts/seed_products.js
import mongoose from 'mongoose';
import { config } from '../config.js';
import { ProductModel } from '../mongo_models/product_mongo.js';

const initialProducts = [
  {
    name: 'Magic Clip Cordless 5 Star',
    brand: 'Wahl',
    category: 'maquinas',
    description: 'Cortadora inalámbrica profesional con cuchilla Stagger-Tooth de dientes escalonados para desvanecidos precisos y motor rotativo de alta potencia.',
    price: 245000,
    stock: 8,
    imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'SkeletonFX Outliner Gold',
    brand: 'BaBylissPRO',
    category: 'patilleras',
    description: 'Patillera de precisión con cuchilla en T expuesta 360° de titanio ajustable a cero, ideal para contornos, diseños y líneas limpias.',
    price: 289000,
    stock: 5,
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Tijera Filo Navaja 6.0" Acero Japonés',
    brand: 'Jaguar Solingen',
    category: 'tijeras',
    description: 'Tijera ergonómica de acero inoxidable templado al hielo con tornillo de tensión regulable para técnicas de desfilado y corte en seco.',
    price: 98000,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'ProFoil Lithium Titanium Shaver',
    brand: 'Andis',
    category: 'afeitado',
    description: 'Afeitadora de láminas hipoalergénicas de titanio dorado para acabados al ras sin irritación y limpieza de cuello.',
    price: 165000,
    stock: 6,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Polvo Texturizador Mate Volumen 20g',
    brand: 'Black Fade Lab',
    category: 'insumos',
    description: 'Polvo de fijación flexible y acabado seco natural. Aporta densidad instantánea sin dejar residuos visibles.',
    price: 18500,
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1626808642875-0aa545482dfb?auto=format&fit=crop&w=800&q=80',
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Conectado a MongoDB Atlas...');

    await ProductModel.deleteMany({});
    const inserted = await ProductModel.insertMany(initialProducts);
    console.log(`Se cargaron ${inserted.length} herramientas exitosamente.`);
  } catch (error) {
    console.error('Error ejecutando seed de productos:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedProducts();
```

Agregar el comando en `backend/package.json`:
```json
"scripts": {
  "seed": "node scripts/seed_admin.js",
  "seed:products": "node scripts/seed_products.js",
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

---

## 8. Criterios de Aceptación y Verificación (`test.http`)

Antes de pasar al **Sprint 2**, verificar los siguientes puntos:

- [ ] Al ejecutar `npm run dev`, la consola confirma conexión exitosa contra el cluster de **MongoDB Atlas** (no localhost).
- [ ] Al ejecutar `npm run seed:products`, las 5 herramientas aparecen en la colección `products` dentro de MongoDB Compass / Atlas Web.
- [ ] `GET http://localhost:3000/api/products` responde `200 OK` con el array de herramientas sin requerir token.
- [ ] `POST http://localhost:3000/api/products` sin token o con usuario rol `cliente` responde `401` / `403`.
- [ ] `POST http://localhost:3000/api/products` con token de rol `admin` crea el producto y responde `201 Created`.