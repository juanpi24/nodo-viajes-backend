# 🛫 ViajesAR - Backend API REST

Backend de la plataforma de venta de paquetes turísticos **ViajesAR**. Expone una API REST para autenticación, gestión de usuarios y paquetes, favoritos, órdenes y pagos con Mercado Pago.

El proyecto utiliza una arquitectura en capas basada en rutas, controladores, servicios, repositorios y modelos Mongoose.

## 🛠️ Tecnologías

- Node.js con ES Modules
- Express 4
- MongoDB y Mongoose 8
- JSON Web Tokens
- bcryptjs
- Zod
- Mercado Pago SDK
- Axios
- dotenv
- CORS
- nodemon

## ✅ Requisitos

- Node.js 18 o superior
- npm
- MongoDB local o MongoDB Atlas
- Credenciales de Mercado Pago para probar pagos
- Frontend configurado para recibir los retornos de pago

## 🏗️ Arquitectura del proyecto

```text
nodo-viajes-backend/
├── app.js
├── package.json
├── .env.example
└── src/
    ├── config/          # Entorno y conexión MongoDB
    ├── constants/       # Categorías y constantes
    ├── controllers/     # Request y response HTTP
    ├── middlewares/     # JWT, roles y errores
    ├── models/          # Modelos Mongoose
    ├── repositories/    # Acceso a datos
    ├── routes/          # Definición de endpoints
    ├── schemas/         # Validaciones Zod
    ├── seed/            # Creación del administrador
    ├── services/        # Reglas de negocio
    ├── utils/           # JWT, bcrypt y Mercado Pago
    └── validations/     # Middleware de validación
```

Flujo de una petición:

```text
Request -> Ruta -> Validación -> Middleware -> Controlador -> Servicio -> Repositorio -> MongoDB
```

## 🚀 Instalación local

### 📥 1. Clonar el repositorio

```bash
git clone https://github.com/juanpi24/nodo-viajes-backend.git
cd nodo-viajes-backend
```

### 📦 2. Instalar dependencias

```bash
npm install
```

### ⚙️ 3. Configurar el entorno

```bash
cp .env.example .env
```

En Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Completa las variables reales en `.env`.

### 💻 4. Ejecutar en desarrollo

```bash
npm run dev
```

El servidor utiliza `http://localhost:3000` por defecto.

### 🌐 5. Ejecutar en producción

```bash
npm start
```

### 👤 6. Crear el administrador inicial

```bash
npm run seed:admin
```

Credenciales creadas por el seed:

- Email: `admin@nodoviajes.com`
- Contraseña: `admin123`
- Rol: `admin`

> Cambia estas credenciales antes de utilizar el sistema con datos reales.

## 🔐 Variables de entorno

| Variable | Requerida | Default | Uso |
|---|---:|---|---|
| `PORT` | No | `3000` | Puerto HTTP |
| `MONGO_URI` | Sí | — | Cadena de conexión a MongoDB |
| `JWT_SECRET` | Sí | — | Firma de tokens JWT |
| `JWT_EXPIRES_IN` | No | `7d` | Duración de los tokens |
| `NODE_ENV` | No | `development` | Entorno de ejecución |
| `FRONTEND_URL` | No | `http://localhost:5173` | CORS y URLs de retorno de Mercado Pago |
| `BACKEND_URL` | No | `http://localhost:3000` | URL pública usada por la integración de pagos |
| `MP_ACCESS_TOKEN` | Para pagos | vacío | Access token privado de Mercado Pago |
| `MP_PUBLIC_KEY` | Para pagos | vacío | Public key de Mercado Pago |
| `EXTERNAL_API_MOCKAPI_URL` | No | URL de MockAPI configurada | Fuente para importar paquetes |
| `EXTERNAL_API_METEO_URL` | No | `https://api.open-meteo.com/v1/forecast` | API de clima |

Ejemplo `.env`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/nodo_viajes
JWT_SECRET=reemplazar_por_un_secreto_largo

JWT_EXPIRES_IN=7d
NODE_ENV=development

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000

MP_ACCESS_TOKEN=
MP_PUBLIC_KEY=

EXTERNAL_API_MOCKAPI_URL=https://6ae348d9933120ae20f898f8.mockapi.io/destinosAR
EXTERNAL_API_METEO_URL=https://api.open-meteo.com/v1/forecast
```

## 🛡️ Autenticación y autorización

Las rutas protegidas reciben el token de acceso:

```http
Authorization: Bearer <token>
```

- **Público:** no requiere autenticación.
- **Autenticado:** requiere un JWT válido.
- **Cliente:** requiere autenticación y rol `cliente`.
- **Admin:** requiere autenticación y rol `admin`.

La API devuelve errores con este formato general:

```json
{
  "message": "Descripción del error"
}
```

También puede responder con `errors` cuando corresponde a un error de validación de Mongoose.

## 📡 Documentación de endpoints

Prefijo general: `/api`

### 💓 Estado y salud

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| `GET` | `/api/health` | Comprueba que la API está activa | Público |

Respuesta:

```json
{
  "ok": true
}
```

### 🔑 Autenticación

#### 📝 `POST /api/auth/register`

Registra un usuario con rol `cliente`.

Body:

```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "123456"
}
```

Respuesta `201`:

```json
{
  "user": {
    "_id": "...",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "rol": "cliente"
  },
  "token": "<jwt>"
}
```

Errores comunes: `409` si el email ya existe.

#### 🔓 `POST /api/auth/login`

Autentica al usuario y devuelve un JWT.

Body:

```json
{
  "email": "juan@example.com",
  "password": "123456"
}
```

Respuesta `200`: el mismo formato de registro, incluyendo `user` y `token`.

Error común: `401` si las credenciales son inválidas.

#### 🧑‍💻 `GET /api/auth/me`

Devuelve el usuario asociado al token enviado en el header `Authorization`.

Acceso: autenticado.

Respuesta `200`:

```json
{
  "user": {
    "_id": "...",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "rol": "cliente"
  }
}
```

#### ✏️ `PUT /api/auth/profile`

Permite que el usuario autenticado actualice su propio perfil sin modificar usuarios de otros identificadores.

Acceso: autenticado.

Header:

```http
Authorization: Bearer <token>
```

Body:

```json
{
  "nombre": "Juan Pablo Pérez",
  "email": "juan.perez@example.com",
  "password": "NuevaPassword123"
}
```

- `nombre`: requerido por la validación Zod; debe tener entre 2 y 80 caracteres.
- `email`: requerido por la validación Zod y debe ser una dirección válida.
- `password`: opcional; si se informa, debe tener al menos 6 caracteres.
- La contraseña se cifra con bcrypt antes de guardar el usuario.
- El email no puede estar registrado por otro usuario.

Respuesta `200`:

```json
{
  "user": {
    "_id": "...",
    "nombre": "Juan Pablo Pérez",
    "email": "juan.perez@example.com",
    "rol": "cliente"
  }
}
```

Errores comunes:

- `401`: token faltante, inválido o expirado.
- `409`: el nuevo email ya está registrado por otro usuario.
- `400`: datos inválidos o contraseña demasiado corta.

Ejemplo con curl:

```bash
curl -X PUT http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d "{\"nombre\":\"Juan Pablo Perez\",\"email\":\"juan.perez@example.com\",\"password\":\"NuevaPassword123\"}"
```

### 👥 Usuarios

Todas las rutas de este recurso requieren rol `admin`.

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/users` | Crear usuario |
| `GET` | `/api/users` | Listar todos los usuarios |
| `GET` | `/api/users/:id` | Obtener un usuario |
| `PUT` | `/api/users/:id` | Actualizar datos o rol |
| `DELETE` | `/api/users/:id` | Eliminar usuario |

Body para crear:

```json
{
  "nombre": "Administrador",
  "email": "nuevo-admin@example.com",
  "password": "123456",
  "rol": "admin"
}
```

El rol aceptado puede ser `admin` o `cliente`.

Body para actualizar:

```json
{
  "nombre": "Nuevo nombre",
  "email": "nuevo@example.com",
  "rol": "cliente"
}
```

El password no se puede actualizar mediante este endpoint.

### 🧳 Paquetes turísticos

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| `GET` | `/api/packages` | Listar paquetes con filtros y paginación | Público |
| `GET` | `/api/packages/:id` | Obtener un paquete | Público |
| `GET` | `/api/packages/:id/weather` | Consultar clima del paquete | Público |
| `POST` | `/api/packages` | Crear paquete | Admin |
| `PUT` | `/api/packages/:id` | Actualizar paquete | Admin |
| `DELETE` | `/api/packages/:id` | Eliminar paquete | Admin |
| `POST` | `/api/packages/import` | Importar paquetes desde la API externa | Admin |

#### 📋 Listar paquetes

```http
GET /api/packages?page=1&limit=10&search=bariloche&categoria=Naturaleza&minPrecio=10000&maxPrecio=200000
```

Parámetros de consulta:

| Parámetro | Tipo | Descripción |
|---|---|---|
| `page` | número | Página actual; mínimo 1 |
| `limit` | número | Cantidad por página; mínimo 1 |
| `search` | texto | Busca en título y destino |
| `categoria` | texto | Filtra por categoría |
| `minPrecio` | número | Precio mínimo |
| `maxPrecio` | número | Precio máximo |

Respuesta:

```json
{
  "data": [],
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

#### ✏️ Crear o actualizar paquete

Body para crear:

```json
{
  "titulo": "Escapada a Bariloche",
  "destino": "Río Negro",
  "descripcion": "Viaje turístico a los lagos y montañas patagónicas.",
  "precio": 150000,
  "stock": 10,
  "imagen": "https://example.com/bariloche.jpg",
  "categoria": "Lagos y Glaciares",
  "destacado": true,
  "coordenadas": {
    "lat": -41.1335,
    "lng": -71.3103
  }
}
```

Categorías admitidas:

- `Todas`
- `Naturaleza`
- `Lagos y Glaciares`
- `Montaña`
- `Aventura`
- `Ciudad`

Respuesta de creación:

```json
{
  "data": {
    "_id": "...",
    "titulo": "Escapada a Bariloche",
    "stock": 10
  }
}
```

El endpoint de actualización admite los campos del modelo como parciales.

#### 🌤️ Clima del paquete

Consulta las coordenadas guardadas en el paquete y las usa contra Open-Meteo.

Respuesta:

```json
{
  "temperatura": 15,
  "viento": 10,
  "condicion": "Cielo despejado"
}
```

Si el paquete no tiene coordenadas:

```json
{
  "mensaje": "Este paquete no tiene coordenadas configuradas para mostrar el clima."
}
```

#### 📥 Importar paquetes

Solicita los datos a `EXTERNAL_API_MOCKAPI_URL`, usa el título como clave de actualización y realiza upsert.

Respuesta:

```json
{
  "message": "Importación completada",
  "totalRecibidos": 20,
  "nuevos": 20,
  "actualizados": 0
}
```

### ❤️ Favoritos

Todas las rutas requieren autenticación y rol `cliente`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/favorites` | Listar favoritos del usuario |
| `POST` | `/api/favorites/:packageId` | Agregar paquete a favoritos |
| `DELETE` | `/api/favorites/:packageId` | Quitar paquete de favoritos |

Respuesta de creación:

```json
{
  "message": "Agregado a favoritos",
  "favoritos": ["<packageId>"]
}
```

Respuesta de eliminación:

```json
{
  "message": "Eliminado de favoritos",
  "favoritos": []
}
```

### 🛒 Órdenes y pagos

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| `POST` | `/api/orders` | Crear orden y preferencia de Mercado Pago | Cliente |
| `GET` | `/api/orders/mis-ordenes` | Listar órdenes del cliente autenticado | Cliente |
| `GET` | `/api/orders/:id/verify?payment_id=<id>` | Verificar el pago con Mercado Pago | Autenticado |
| `POST` | `/api/orders/:id/cancel` | Cancelar una orden pendiente propia | Cliente |
| `GET` | `/api/orders?page=1&limit=10` | Listar todas las órdenes | Admin |

#### ➕ Crear una orden

Body:

```json
{
  "items": [
    {
      "package": "0123456789abcdef01234567",
      "cantidad": 2
    }
  ]
}
```

El backend verifica que los paquetes existan y que exista stock suficiente. Durante la creación:

1. Calcula el total usando el precio almacenado en MongoDB.
2. Descuenta el stock de los paquetes.
3. Crea la orden con estado `pending`.
4. Crea una preferencia en Mercado Pago.
5. Guarda el ID de preferencia en la orden.

Respuesta `201`:

```json
{
  "orderId": "<orderId>",
  "init_point": "https://www.mercadopago.com...",
  "sandbox_init_point": "https://sandbox.mercadopago.com..."
}
```

Estados posibles:

- `pending`
- `approved`
- `rejected`
- `cancelled`

#### 💳 Verificar pago

```http
GET /api/orders/<orderId>/verify?payment_id=<paymentId>
```

El backend consulta Mercado Pago y valida que `external_reference` corresponda a la orden. Después actualiza el estado y el identificador del pago.

Respuesta:

```json
{
  "data": {
    "_id": "<orderId>",
    "estado": "approved",
    "mpPaymentId": "<paymentId>"
  }
}
```

#### ❌ Cancelar una orden

Solo puede cancelar el usuario dueño de la orden. La orden debe encontrarse en estado `pending`.

Respuesta:

```json
{
  "data": {
    "_id": "<orderId>",
    "estado": "cancelled"
  },
  "message": "Orden cancelada"
}
```

#### 📜 Órdenes del usuario

```http
GET /api/orders/mis-ordenes
```

Respuesta:

```json
{
  "data": []
}
```

#### 📊 Órdenes para administradores

```http
GET /api/orders?page=1&limit=10
```

Respuesta:

```json
{
  "data": [],
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0
  }
}
```

## ⚡ Ejemplos rápidos con curl

### 💓 Salud

```bash
curl http://localhost:3000/api/health
```

### 📝 Registro

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"nombre\":\"Juan Perez\",\"email\":\"juan@example.com\",\"password\":\"123456\"}"
```

### 🔓 Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"juan@example.com\",\"password\":\"123456\"}"
```

### 🧳 Crear paquete como admin

```bash
curl -X POST http://localhost:3000/api/packages \
  -H "Authorization: Bearer <token_admin>" \
  -H "Content-Type: application/json" \
  -d "{\"titulo\":\"Bariloche\",\"destino\":\"Río Negro\",\"descripcion\":\"Viaje de aventura y naturaleza\",\"precio\":150000,\"stock\":10,\"imagen\":\"https://example.com/bariloche.jpg\",\"categoria\":\"Naturaleza\",\"destacado\":true}"
```

### 🛒 Crear orden como cliente

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer <token_cliente>" \
  -H "Content-Type: application/json" \
  -d "{\"items\":[{\"package\":\"0123456789abcdef01234567\",\"cantidad\":1}]}"
```

## 🤖 Uso de Inteligencia Artificial

Durante el desarrollo del backend se utilizó asistencia de modelos de IA para acelerar el diseño, la implementación y la revisión técnica.

### 🧠 DeepSeek

Se utilizó como apoyo para:

- Analizar la organización de la lógica de negocio.
- Proponer mejoras en servicios y repositorios.
- Generar ejemplos de implementación y consultas.
- Organizar controladores, rutas y middlewares.
- Revisar errores y alternativas de estructura.
- Integrar autenticación JWT y autorización por roles.
- Revisar validaciones Zod.
- Integrar el SDK de Mercado Pago.
- Mejorar el manejo de errores y legibilidad del código.

### 🤖 Claude

Se utilizó como apoyo para:

- Redactar documentación técnica y ejemplos de API.
- Generar y mantener la documentación del backend.

Todo el código y contenido producido con IA fue revisado, adaptado y probado antes de incorporarlo al proyecto.

## ☁️ Despliegue

Configuración general para Render u otro proveedor compatible con Node.js:

1. Conectar el repositorio.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Agregar `MONGO_URI`, `JWT_SECRET` y las demás variables necesarias.
5. Configurar `FRONTEND_URL` con la URL pública real del frontend.
6. Configurar `BACKEND_URL` con la URL pública real del backend.
7. Configurar credenciales válidas de Mercado Pago.

## 👨‍💻 Autor

**Juan Pablo Millicay**
2026
