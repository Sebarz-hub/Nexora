-- =============================================================================
-- 00000000000001_roles_y_permisos.sql
-- Catálogo de roles del sistema.
-- Decisión: el rol se almacena en public.perfiles.rol (1-1).
-- Si en el futuro se necesita N-N por usuario, introducir public.usuario_roles.
-- =============================================================================

create table if not exists public.roles (
  id           public.rol_usuario primary key,
  nombre       text not null,
  descripcion  text,
  created_at   timestamptz not null default now()
);

comment on table public.roles is
  'Catálogo de roles. La PK es el enum rol_usuario (1-1 con el enum).';

-- Seed de catálogo (idempotente). Los registros viven también como enum,
-- pero esta tabla permite agregar descripciones editables sin tocar SQL.
insert into public.roles (id, nombre, descripcion) values
  ('admin',   'Administrador', 'Control total del sistema. Único rol que gestiona usuarios y configuración.'),
  ('docente', 'Docente',       'Reserva espacios para sus clases y consulta inventario de los mismos.'),
  ('rector',  'Rector/Directivo', 'Visualización amplia para toma de decisiones y reportes.'),
  ('externo', 'Usuario externo', 'Solicita reservas que requieren aprobación (RF24, RN4).')
on conflict (id) do nothing;