# 🎧 DJ, ponme esta canción...

PWA mobile-first para que el público de una fiesta pida y vote canciones en tiempo real, y el DJ las gestione desde su móvil.

## Requisitos

- Node.js 18+
- Una cuenta y proyecto en [Supabase](https://supabase.com)

## Instalación

```bash
npm install
```

## Configuración de Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **Project Settings → API**, copia la `Project URL` y la `anon public key`.
3. En **SQL Editor**, ejecuta en orden los dos archivos de `supabase/migrations/`:
   - `0001_init.sql` (tablas, índices, funciones)
   - `0002_rls.sql` (políticas de seguridad Row Level Security)
4. En **Authentication → Providers**, deja habilitado "Email".
   - Opcional (recomendado para pruebas rápidas en fiesta real): en **Authentication → Settings**, desactiva "Confirm email" para que el DJ pueda entrar justo después de registrarse sin revisar el correo.
5. No se necesita ninguna otra configuración manual: las tablas `events`, `requests`, `votes`, los triggers y las políticas RLS quedan creados por las migraciones.

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_MUSIC_PROVIDER=itunes
```

La búsqueda musical usa por defecto la API pública de iTunes (gratuita, sin API key). La arquitectura (`src/lib/music`) está preparada para añadir otros proveedores más adelante.

## Ejecución local

```bash
npm run dev
```

Abre `http://localhost:3000`.

## Build de producción

```bash
npm run build
npm run start
```

## Despliegue

Cualquier plataforma compatible con Next.js (Vercel recomendado). Configura las mismas variables de entorno en el panel de despliegue.

## Flujo de uso

- **DJ**: `/` → Crear cuenta/entrar → Crear fiesta → pantalla de compartir con QR → dashboard de peticiones en tiempo real.
- **Público**: escanea el QR → `/party/[codigo]` → busca y pide canciones, apoya las existentes, ve el ranking en vivo. Sin registro.

## Estructura

```
src/
  app/            rutas (App Router)
  components/     componentes por dominio (dj, party, shared)
  hooks/          hooks de React (auth, realtime)
  lib/supabase/   clientes y acceso a datos
  lib/music/      proveedor de búsqueda musical (abstraído)
  lib/utils/      identidad anónima, generación de QR/PNG
  types/          tipos compartidos
supabase/migrations/  SQL de base de datos y RLS
```
