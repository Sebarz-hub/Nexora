# Decisiones - Semana 8 (cimientos)

## Hechas
- D-01 Migracion 011 partida en 011 (enums) y 012 (estructura). Postgres no deja usar un valor de enum recien agregado en la misma transaccion; el EXCLUDE de reservas filtra por 'pendiente' y 'confirmada'.
- D-02 Migraciones idempotentes y defensivas (create if not exists, DO blocks), porque el estado real del repo no se pudo comparar. Ejecuta `scripts/auditar-esquema.sql` y revisa diferencias antes de aplicar.
- D-03 Enums existentes con valores sobrantes (ej. 'estudiante') no se limpian: ALTER TYPE no puede borrar valores. La app los trata como invalidos (esRol los rechaza y el middleware cierra sesion).
- D-04 Si perfiles.rol no era rol_usuario se convierte; valores desconocidos pasan a 'externo' (menor privilegio). Si hay politicas RLS que dependen de la columna, el ALTER fallara: borrarlas, migrar y recrearlas en la misma 012.
- D-05 Funciones nexora_rol_actual() y nexora_es_admin() con prefijo nexora_ para no chocar con funciones existentes.
- D-06 Trigger nexora_proteger_ultimo_admin: impide bajar de rol o desactivar al ultimo admin activo.
- D-07 notificaciones: sin politica INSERT (solo funciones/triggers security definer, semana 10); UPDATE solo de la columna leida.
- D-08 Sala de Juntas del Anexo B: ubicacion 'Por definir' y capacidad 12 (PROPUESTA, el anexo dice "definir").
- D-09 Sidebar de escritorio incluye Novedades (el cap. 9 solo lista seis items; en movil esta en Mas). PROPUESTA.
- D-10 El middleware consulta perfiles en cada peticion para validar rol y activo. Si pesa, mover rol a app_metadata del JWT via hook de Auth.
- D-11 Login: mensaje generico ante credenciales invalidas; 429 de Auth se muestra como bloqueo por intentos.

## Pendiente
- Reunir el resultado de auditar-esquema.sql y ajustar 012 a lo que haya.
- Pantalla /recuperar y actualizar ultimo_acceso (requiere funcion security definer o politica de UPDATE limitada).
- Confirmar si las tablas roles y sesiones del esquema actual son redundantes (no se borraron).
- CHECKs PR-1/PR-2 y funciones de notificacion: semanas 10 y 11.
- Preguntas abiertas del cap. 14 (RF03, RF12, RF25, RN1/2/5/6/7, rector reserva?, sedes).

## Tailwind: colores del cap. 10 (merge en apps/web/tailwind.config.ts)
colors: { nexora: { blue: '#1E40AF', navy: '#14295C', teal: '#0D9488', amber: '#F59E0B', cloud: '#F3F4F6', slate: '#6B7280' } }
fontFamily: { display: ['Montserrat', 'system-ui', 'sans-serif'], sans: ['Ubuntu', 'system-ui', 'sans-serif'] }

## Dependencias
pnpm --filter web add @supabase/ssr @supabase/supabase-js zod lucide-react
pnpm --filter web add -D vitest   # alias '@' en vitest.config.ts

## Probar
supabase start && supabase db reset
SUPABASE_ANON_KEY=... SUPABASE_SERVICE_ROLE_KEY=... pnpm --filter web vitest run
