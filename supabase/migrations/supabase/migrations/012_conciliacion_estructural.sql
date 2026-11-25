-- 012 (v2): adaptada al esquema real (000-009). Aditiva e idempotente.
create extension if not exists btree_gist;

create or replace function public.nexora_set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- 1. perfiles: columnas del modelo unificado, si faltan -------------------------
alter table public.perfiles add column if not exists organizacion text;
alter table public.perfiles add column if not exists ultimo_acceso timestamptz;
alter table public.perfiles add column if not exists activo boolean not null default true;

-- 2. funciones de rol (prefijo nexora_: no chocan con is_admin/auth_rol) --------
create or replace function public.nexora_rol_actual() returns public.rol_usuario
language sql stable security definer set search_path = public as
$$ select rol from public.perfiles where id = auth.uid() and activo $$;

create or replace function public.nexora_es_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select rol = 'admin' from public.perfiles where id = auth.uid() and activo), false) $$;

grant execute on function public.nexora_rol_actual() to authenticated;
grant execute on function public.nexora_es_admin() to authenticated;

-- 3. no dejar el sistema sin administrador ------------------------------------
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

-- 4. reservas: RN3 como restriccion real (C-17) ---------------------------------
-- El esquema guarda fecha_inicio/fecha_fin; se agrega "rango" calculado.
alter table public.reservas add column if not exists rango tstzrange
  generated always as (tstzrange(fecha_inicio, fecha_fin, '[)')) stored;

do $$
declare c record;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.reservas'::regclass and contype = 'x'
              and conname <> 'reservas_no_solapamiento' loop
    execute format('alter table public.reservas drop constraint %I', c.conname);
  end loop;
  if not exists (select 1 from pg_constraint
                  where conname = 'reservas_no_solapamiento' and conrelid = 'public.reservas'::regclass) then
    alter table public.reservas add constraint reservas_no_solapamiento
      exclude using gist (espacio_id with =, rango with &&)
      where (estado in ('pendiente','confirmada'));
  end if;
end $$;

-- 5. notificaciones: la tabla ya existe (006). Solo se endurece su RLS ----------
-- Antes: notificaciones_self permitia ALL al dueno. Ahora el dueno solo lee y marca leida.
drop policy if exists notificaciones_self on public.notificaciones;
drop policy if exists notificaciones_select_propias on public.notificaciones;
create policy notificaciones_select_propias on public.notificaciones
  for select to authenticated using (usuario_id = auth.uid());
drop policy if exists notificaciones_update_propias on public.notificaciones;
create policy notificaciones_update_propias on public.notificaciones
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
revoke update on public.notificaciones from authenticated;
grant update (leida) on public.notificaciones to authenticated;
-- notificaciones_admin_all (009) se conserva.

-- 6. configuracion_sistema: ya existe (RLS en 009). Solo se completan claves ----
do $$
begin
  insert into public.configuracion_sistema (clave, valor)
  select v.clave, v.valor::jsonb
    from (values
      ('hora_apertura',       '"07:00"'),
      ('hora_cierre',         '"19:00"'),
      ('dias_operativos',     '["lun","mar","mie","jue","vie","sab"]'),
      ('reserva_min_minutos', '30'),
      ('reserva_max_minutos', '480'),
      ('zona_horaria',        '"America/Bogota"')
    ) as v(clave, valor)
   where not exists (select 1 from public.configuracion_sistema c where c.clave = v.clave);
exception when others then
  raise notice 'No se pudieron sembrar claves en configuracion_sistema (%): revisa sus columnas', sqlerrm;
end $$;
