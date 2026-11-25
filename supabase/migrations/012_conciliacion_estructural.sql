-- 012: perfiles/rol, funciones de rol, ultimo admin, EXCLUDE por estado,
-- notificaciones y configuracion_sistema. Aditiva e idempotente.
create extension if not exists btree_gist;

create or replace function public.nexora_set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- 1. perfiles ------------------------------------------------------------
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre_completo text not null default '',
  correo text,
  rol public.rol_usuario not null default 'externo',
  activo boolean not null default true,
  organizacion text,
  ultimo_acceso timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.perfiles add column if not exists organizacion text;
alter table public.perfiles add column if not exists ultimo_acceso timestamptz;
alter table public.perfiles add column if not exists activo boolean not null default true;

-- Si rol existente no es rol_usuario (text, otro enum), se convierte.
-- Valores desconocidos (ej. 'estudiante') pasan al rol de menor privilegio.
do $$
declare t text;
begin
  select udt_name into t from information_schema.columns
   where table_schema='public' and table_name='perfiles' and column_name='rol';
  if t is not null and t <> 'rol_usuario' then
    raise notice 'perfiles.rol era %: se convierte a rol_usuario (desconocidos -> externo)', t;
    alter table public.perfiles alter column rol drop default;
    alter table public.perfiles alter column rol type public.rol_usuario using (
      case lower(rol::text)
        when 'admin' then 'admin' when 'rector' then 'rector'
        when 'docente' then 'docente' when 'personal' then 'personal'
        else 'externo' end)::public.rol_usuario;
    alter table public.perfiles alter column rol set default 'externo';
    alter table public.perfiles alter column rol set not null;
  end if;
end $$;

-- 2. funciones de rol (security definer: evitan recursion de RLS) ----------
create or replace function public.nexora_rol_actual() returns public.rol_usuario
language sql stable security definer set search_path = public as
$$ select rol from public.perfiles where id = auth.uid() and activo $$;

create or replace function public.nexora_es_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select rol = 'admin' from public.perfiles where id = auth.uid() and activo), false) $$;

grant execute on function public.nexora_rol_actual() to authenticated;
grant execute on function public.nexora_es_admin() to authenticated;

-- 3. no dejar el sistema sin administrador ---------------------------------
create or replace function public.nexora_proteger_ultimo_admin() returns trigger
language plpgsql as $$
begin
  if old.rol = 'admin' and old.activo and (new.rol <> 'admin' or not new.activo) then
    if not exists (select 1 from public.perfiles where rol = 'admin' and activo and id <> old.id) then
      raise exception 'No puedes quitar el último administrador del sistema' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_proteger_ultimo_admin on public.perfiles;
create trigger trg_proteger_ultimo_admin before update of rol, activo on public.perfiles
  for each row execute function public.nexora_proteger_ultimo_admin();

-- 4. reservas: EXCLUDE solo para pendiente y confirmada (C-17) ---------------
do $$
declare c record;
begin
  if to_regclass('public.reservas') is not null and exists (
    select 1 from information_schema.columns
     where table_schema='public' and table_name='reservas' and column_name='rango') then
    for c in select conname from pg_constraint
              where conrelid = 'public.reservas'::regclass and contype = 'x'
                and conname <> 'reservas_no_solapamiento' loop
      execute format('alter table public.reservas drop constraint %I', c.conname);
    end loop;
    if not exists (select 1 from pg_constraint where conname = 'reservas_no_solapamiento'
                    and conrelid = 'public.reservas'::regclass) then
      alter table public.reservas add constraint reservas_no_solapamiento
        exclude using gist (espacio_id with =, rango with &&)
        where (estado in ('pendiente','confirmada'));
    end if;
  else
    raise notice 'reservas.rango no existe: revisa scripts/auditar-esquema.sql';
  end if;
end $$;

-- 5. notificaciones (RN9) --------------------------------------------------
create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfiles(id) on delete cascade,
  tipo text not null,
  titulo text not null,
  mensaje text not null default '',
  leida boolean not null default false,
  referencia_tipo text,
  referencia_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notificaciones_usuario on public.notificaciones (usuario_id, leida, created_at desc);
drop trigger if exists trg_notificaciones_updated on public.notificaciones;
create trigger trg_notificaciones_updated before update on public.notificaciones
  for each row execute function public.nexora_set_updated_at();

alter table public.notificaciones enable row level security;
drop policy if exists notificaciones_select_propias on public.notificaciones;
create policy notificaciones_select_propias on public.notificaciones
  for select to authenticated using (usuario_id = auth.uid());
drop policy if exists notificaciones_update_propias on public.notificaciones;
create policy notificaciones_update_propias on public.notificaciones
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
-- Sin politica de INSERT: solo triggers/funciones security definer crean notificaciones.
revoke update on public.notificaciones from authenticated;
grant update (leida) on public.notificaciones to authenticated;

-- 6. configuracion_sistema (M5) ---------------------------------------------
create table if not exists public.configuracion_sistema (
  clave text primary key,
  valor jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_config_updated on public.configuracion_sistema;
create trigger trg_config_updated before update on public.configuracion_sistema
  for each row execute function public.nexora_set_updated_at();

alter table public.configuracion_sistema enable row level security;
drop policy if exists config_select on public.configuracion_sistema;
create policy config_select on public.configuracion_sistema for select to authenticated using (true);
drop policy if exists config_admin_all on public.configuracion_sistema;
create policy config_admin_all on public.configuracion_sistema
  for all to authenticated using (public.nexora_es_admin()) with check (public.nexora_es_admin());

insert into public.configuracion_sistema (clave, valor) values
  ('hora_apertura',       '"07:00"'),
  ('hora_cierre',         '"19:00"'),
  ('dias_operativos',     '["lun","mar","mie","jue","vie","sab"]'),
  ('reserva_min_minutos', '30'),
  ('reserva_max_minutos', '480'),
  ('zona_horaria',        '"America/Bogota"')
on conflict (clave) do nothing;
