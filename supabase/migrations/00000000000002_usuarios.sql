-- =============================================================================
-- 00000000000002_usuarios.sql
-- Modelo de usuarios.
-- Decisión de diseño:
--   * auth.users (Supabase Auth) maneja credenciales, email, MFA, etc.
--   * public.perfiles extiende con los datos de dominio del SENA.
--   * Relación 1-1: cada auth.users.id tiene a lo sumo un perfil.
--   * El rol se guarda en perfiles.rol (1-1). Si se requiere N-N,
--     introducir public.usuario_roles (no se hace ahora por simplicidad).
-- =============================================================================

create table if not exists public.perfiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  rol             public.rol_usuario not null default 'externo',
  nombre_completo text not null,
  documento       text unique,
  telefono        text,
  correo_contacto text,
  institucion     text,
  activo          boolean not null default true,
  -- Auditoría
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references public.perfiles(id) on delete set null,
  updated_by      uuid references public.perfiles(id) on delete set null
);

comment on table public.perfiles is
  'Extiende auth.users con datos del dominio. La PK referencia auth.users.id (1-1).';

comment on column public.perfiles.rol is
  'Rol del usuario en el sistema. 1-1; el catálogo vive en public.roles.';

create index if not exists idx_perfiles_rol on public.perfiles (rol);
create index if not exists idx_perfiles_activo on public.perfiles (activo);

-- Trigger updated_at
drop trigger if exists trg_perfiles_updated_at on public.perfiles;
create trigger trg_perfiles_updated_at
  before update on public.perfiles
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Auditoría de inicio de sesión (RF06).
-- Una fila por intento (exitoso o fallido). Las inserciones las hace una
-- Edge Function o el hook de Supabase Auth (a configurar).
-- =============================================================================

create table if not exists public.sesiones (
  id           uuid primary key default gen_random_uuid(),
  usuario_id   uuid references public.perfiles(id) on delete set null,
  ip           inet,
  user_agent   text,
  exito        boolean not null,
  motivo_fallo text,
  fecha_hora   timestamptz not null default now()
);

comment on table public.sesiones is
  'Bitácora de intentos de autenticación (RF06). Indexada por usuario + fecha.';

create index if not exists idx_sesiones_usuario_fecha
  on public.sesiones (usuario_id, fecha_hora desc);

create index if not exists idx_sesiones_exito
  on public.sesiones (exito)
  where exito = false;