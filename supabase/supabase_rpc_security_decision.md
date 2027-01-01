# Decisión de seguridad RPC: `create_appointment`

Fecha: 2027-01-01  
Estado: Aprobado para MVP

## Contexto

Supabase linter avisa que `public.create_appointment(...)` es una función `SECURITY DEFINER` ejecutable por roles cliente (`anon` / `authenticated`) vía `/rest/v1/rpc/create_appointment`.

Esto implica que la función corre con privilegios del owner y puede saltarse controles que, sin función, dependerían de RLS directo sobre tablas.

Avisos detectados:

- `SECURITY DEFINER` ejecutable por `authenticated`.
- `SECURITY DEFINER` ejecutable por `anon` (sin iniciar sesión).

## Decisión actual (MVP)

**Mantener Opción A**:

- Se mantiene `EXECUTE` para `anon` y `authenticated`.
- El objetivo es soportar reservas desde UI pública sin registro obligatorio.
- Se acepta el warning como riesgo controlado en fase MVP.

## Consecuencia de revocar ahora el EXECUTE

Si se aplica:

```sql
revoke execute on function public.create_appointment(
  uuid, uuid, timestamptz, text, text, text, text
) from public, anon, authenticated;
```

la UI dejaría de poder crear reservas por RPC (fallo `permission denied`), tanto para usuarios no autenticados como autenticados.

## Medidas de control mientras seguimos en Opción A

- Validación estricta de parámetros dentro de `create_appointment`.
- Uso de `search_path` explícito en la función.
- Mantener RLS activo en tablas expuestas.
- Monitorizar uso/errores del endpoint RPC.
- No exponer claves `service_role` en frontend.

## Plan futuro (migración a Opción B)

**Objetivo**: mover la creación de citas a backend propio (Edge Function/API), revocar `EXECUTE` a roles cliente.

Pasos previstos:

1. Implementar endpoint backend para `create_appointment`.
2. Mover validaciones críticas al backend (y/o conservar en SQL como segunda capa).
3. Cambiar frontend para llamar al backend, no al RPC directo.
4. Revocar `EXECUTE` a `anon/authenticated`.
5. Revalidar flujo E2E y retirar warning.
