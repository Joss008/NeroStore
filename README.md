# Page Blox — Catálogo público

Sitio público (catálogo + carrito + pedidos) de **Blox Fruits**. La administración se hace desde la PWA `PWA-Blox`, que alimenta el catálogo en tiempo real vía `localStorage` compartido + `BroadcastChannel`.

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS 3**

## Arquitectura (2 proyectos)

```
BLOX/
├── page_blox/    ← ESTE PROYECTO — Catálogo público
│   ├── /              Home
│   ├── /productos     Catálogo + filtros + búsqueda
│   ├── /productos/[slug]  Detalle
│   ├── /carrito       Carrito + checkout
│   └── /mis-pedidos   Historial del usuario
│
└── PWA-Blox/     ← Panel administrativo (PWA instalable)
    └── /login, /dashboard, /pedidos, /productos
```

## Datos compartidos

**Supabase es la fuente de verdad** (`orders`, `catalog_state`, `payment_methods` — ver `supabase/schema.sql`). Las API routes de cada app leen/escriben allí con la secret key (solo server, bypasea RLS).

`localStorage` queda como **caché local** y `BroadcastChannel("blox-data-sync")` (`src/lib/sync.ts`) sincroniza al instante entre pestañas cuando ambas apps comparten origen:

| Key                  | Quién escribe           | Quién lee                |
| -------------------- | ----------------------- | ------------------------ |
| `blox-admin-products` | PWA admin (crear/eliminar) | Catálogo (render)        |
| `blox-admin-hidden`  | PWA admin               | Catálogo (ocultar items) |
| `blox-orders`        | Catálogo (crear pedido) | Ambas (admin y cliente)  |
| `blox-user`          | Catálogo (login cliente)| Catálogo                 |
| `blox-cart`          | Catálogo (carrito)      | Catálogo                 |

## Cómo ejecutar en desarrollo

Desde la **raíz del repo** (levanta page + PWA + proxy en un mismo origen):

```bash
npm install
npm run dev          # → http://localhost:4000 (catálogo) y http://localhost:4000/admin (PWA)
```

Abrir `localhost:3000` y `localhost:3001` por separado rompe el `localStorage` compartido (orígenes distintos). El proxy en :4000 es obligatorio para que page y PWA se vean como un mismo sitio.

## Deploy recomendado

Para que ambas apps compartan `localStorage` deben estar en el **mismo dominio**:

- **Opción A (subdominios):** `https://pageblox.com` (catálogo) + `https://admin.pageblox.com` (PWA)
- **Opción B (subpath):** `https://blox.com/` (catálogo) + `https://blox.com/admin` (PWA) — desplegadas como dos apps Next.js independientes tras un reverse proxy.

Si se despliegan en dominios diferentes, los datos no se sincronizarán entre apps (cada una tendría su propio `localStorage`).

## Comandos

```bash
# Desarrollo (recomendado): desde la raíz del repo BLOX/
npm run dev          # page + PWA + proxy → http://localhost:4000

# Solo esta app (sin PWA ni proxy compartido)
cd page_blox && npm run dev   # http://localhost:3000
npm run build
npm run start
```

No afiliado oficialmente con Roblox Corporation.
