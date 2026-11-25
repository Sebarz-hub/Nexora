-- 013 (v2): anti-duplicados de espacios, historial de usuarios y refuerzos de RLS.

-- 1. RF09
do $$
begin
  create unique index if not exists uq_espacios_nombre_ubicacion
    on public.espacios (lower(nombre), ubicacion);
exception when unique_violation or undefined_column then
  raise notice 'No se creo uq_espacios_nombre_ubicacion (%): revisa duplicados o nombres de columna', sqlerrm;
end $$;

-- 2. Historial por usuario
create table if not exists public.usuario_historial (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfiles(id) on delete cascade,
  campo text not null,
  valor_anterior text,
  valor_nuevo text,
  cambiado_por uuid,
  created_at timestamptz not null default now()
);
create index if not exists idx_usuario_historial on public.usuario_historial (usuario_id, created_at desc);
alter table public.usuario_historial enable row level security;
drop policy if exists usuario_historial_admin_select on public.usuario_historial;
create policy usuario_historial_admin_select on public.usuario_historial
  for select to authenticated using (public.nexora_es_admin());

-- to_jsonb tolera columnas que no existan (devuelven null en ambos lados).
create or replace function public.nexora_auditar_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
declare c text; v_old text; v_new text;
begin
  foreach c in array array['rol','activo','nombre_completo','nombre','correo','email','organizacion'] loop
    v_old := to_jsonb(old) ->> c;
    v_new := to_jsonb(new) ->> c;
    if v_old is distinct from v_new then
      insert into public.usuario_historial (usuario_id, campo, valor_anterior, valor_nuevo, cambiado_por)
      values (new.id, c, v_old, v_new, auth.uid());
    end if;
  end loop;
  return new;
end $$;
drop trigger if exists trg_auditar_perfil on public.perfiles;
create trigger trg_auditar_perfil after update on public.perfiles
  for each row execute function public.nexora_auditar_perfil();

-- 3. Solo un admin cambia rol o activo
create or replace function public.nexora_bloquear_autoescalada() returns trigger
language plpgsql as $$
begin
  if auth.uid() is not null
     and (new.rol is distinct from old.rol or new.activo is distinct from old.activo)
     and not public.nexora_es_admin() then
    raise exception 'Solo un administrador puede cambiar el rol o el estado' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists trg_bloquear_autoescalada on public.perfiles;
create trigger trg_bloquear_autoescalada before update on public.perfiles
  for each row execute function public.nexora_bloquear_autoescalada();

-- 4. Politicas de admin (se suman a las existentes)
drop policy if exists perfiles_admin_all on public.perfiles;
create policy perfiles_admin_all on public.perfiles
  for all to authenticated using (public.nexora_es_admin()) with check (public.nexora_es_admin());
drop policy if exists espacios_admin_all on public.espacios;
create policy espacios_admin_all on public.espacios
  for all to authenticated using (public.nexora_es_admin()) with check (public.nexora_es_admin());
