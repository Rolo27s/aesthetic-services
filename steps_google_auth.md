# Pasos para activar Google Auth (pendiente)

## 1) Crear credenciales OAuth en Google Cloud
1. Ir a Google Cloud Console → Google Auth Platform.
2. Crear OAuth Client ID tipo **Web application**.
3. En **Authorized JavaScript origins** agregar:
   - `http://localhost:5173`
   - dominio de producción (cuando exista)
4. En **Authorized redirect URIs** agregar la callback de Supabase:
   - Dashboard Supabase → Auth → Providers → Google
   - normalmente: `https://<project-ref>.supabase.co/auth/v1/callback`

Guardar:
- Client ID
- Client Secret

## 2) Activar proveedor Google en Supabase
1. Dashboard Supabase → Auth → Providers → Google.
2. Enable = ON.
3. Pegar Client ID y Client Secret.
4. Guardar.

## 3) Configurar URLs de Auth en Supabase
1. Auth → URL Configuration.
2. Site URL: `http://localhost:5173` (en desarrollo).
3. Añadir Redirect URLs de desarrollo y producción.

## 4) Código frontend (Vite)
Llamar:

```js
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: window.location.origin },
})
```

## 5) Variables de entorno (Vite)
Usar:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

No usar `NEXT_PUBLIC_*` en Vite.
