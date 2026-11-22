-- =============================================================================
-- seed.sql — Datos mínimos para desarrollo local.
-- ADVERTENCIA: NO usar en producción. Solo `supabase db seed` (local).
-- =============================================================================

-- El usuario admin se crea con el flujo normal de Supabase Auth (Dashboard o
-- auth.users insert con hashing manejado por GoTrue). Aquí dejamos un INSERT
-- a auth.users solo si se necesita bootstrap automático en CI:
--
--   insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at)
--   values ('00000000-0000-0000-0000-000000000001', 'admin@nexora.local',
--           '{"nombre_completo":"Admin NEXORA"}'::jsonb, now())
--   on conflict (id) do nothing;
--
-- En su lugar dejamos un perfil placeholder apuntando a un UUID conocido para
-- que las pruebas tengan un admin_id estable:

insert into public.perfiles (id, rol, nombre_completo, documento, correo_contacto)
values (
  '00000000-0000-0000-0000-000000000001',
  'admin',
  'Administrador NEXORA',
  '0000000000',
  'admin@nexora.local'
)
on conflict (id) do nothing;

-- Espacios de muestra
insert into public.espacios (id, nombre, ubicacion, capacidad, tipo, estado, descripcion, created_by)
values
  ('11111111-1111-1111-1111-111111111111', 'Aula 101',          'Bloque A - Piso 1',   30, 'aula',            'activo', 'Aula estándar con tablero y proyector.', '00000000-0000-0000-0000-000000000001'),
  ('22222222-2222-2222-2222-222222222222', 'Laboratorio Redes',  'Bloque B - Piso 2',   20, 'laboratorio',     'activo', 'Laboratorio con 20 equipos y switch core.', '00000000-0000-0000-0000-000000000001'),
  ('33333333-3333-3333-3333-333333333333', 'Auditorio Principal','Bloque C - Piso 1',  150, 'auditorio',       'activo', 'Auditorio con sistema de sonido y proyección.', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;

-- Inventario de muestra
insert into public.inventario_items (espacio_id, nombre, descripcion, categoria, cantidad, estado, created_by)
values
  ('11111111-1111-1111-1111-111111111111', 'Silla universitaria', 'Silla plástica universitaria', 'mobiliario', 30, 'disponible', '00000000-0000-0000-0000-000000000001'),
  ('11111111-1111-1111-1111-111111111111', 'Mesa escolar',        'Mesa para dos personas',       'mobiliario', 15, 'disponible', '00000000-0000-0000-0000-000000000001'),
  ('22222222-2222-2222-2222-222222222222', 'Computador portátil', 'Portátil i5 con Linux',       'tecnologia', 20, 'disponible', '00000000-0000-0000-0000-000000000001'),
  ('33333333-3333-3333-3333-333333333333', 'Micrófono inalámbrico','Mic Shure SM58',              'audio',       2, 'disponible', '00000000-0000-0000-0000-000000000001')
on conflict do nothing;