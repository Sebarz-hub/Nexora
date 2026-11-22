-- =============================================================================
-- 00000000000005_reservas.sql
-- Reservas de espacios.
-- Cubre RF11, RF13, RF21–RF25. Respeta RN3 (no solapada) y RN8 (auto-finalizar).
-- =============================================================================

create table if not exists public.reservas (
  id                  uuid primary key default gen_random_uuid(),
  espacio_id          uuid not null references public.espacios(id) on delete restrict,
  usuario_id          uuid not null references public.perfiles(id) on delete restrict,
  fecha_inicio        timestamptz not null,
  fecha_fin           timestamptz not null,
  estado              public.estado_reserva not null default 'pendiente',
  motivo              text,
  es_externa          boolean not null default false,
  aprobada_por        uuid references public.perfiles(id) on delete set null,
  comprobante_codigo  text unique not null,
  -- Auditoría
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- Restricciones de integridad
  constraint chk_fechas check (fecha_fin > fecha_inicio)
);

comment on table public.reservas is
  'Reservas de espacios. RN3: no solapada para el mismo espacio (validada en Edge Function + índice GiST).';

comment on column public.reservas.estado is
  'pendiente|confirmada|cancelada|finalizada|rechazada. Transiciones controladas por triggers y Edge Functions.';

comment on column public.reservas.comprobante_codigo is
  'Código único que el usuario externo presenta para acreditar la reserva (RF24).';

-- =============================================================================
-- Índices
-- =============================================================================

create index if not exists idx_reservas_espacio_fechas
  on public.reservas (espacio_id, fecha_inicio);

create index if not exists idx_reservas_usuario
  on public.reservas (usuario_id);

create index if not exists idx_reservas_estado
  on public.reservas (estado);

create index if not exists idx_reservas_fecha_fin
  on public.reservas (fecha_fin)
  where estado in ('pendiente', 'confirmada');

-- Índice GiST sobre tstzrange para detección rápida de solapamientos (RN3).
-- Se aplica a reservas activas (no canceladas/rechazadas).
create index if not exists idx_reservas_rango
  on public.reservas using gist (
  espacio_id,
  tstzrange(fecha_inicio, fecha_fin, '[)')
)
where estado in ('pendiente', 'confirmada');

comment on index idx_reservas_rango is
  'Índice GiST para RN3: solapamientos sobre tstzrange indexable.';

-- Trigger updated_at
drop trigger if exists trg_reservas_updated_at on public.reservas;
create trigger trg_reservas_updated_at
  before update on public.reservas
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Trigger: si el solicitante es externo, fuerza estado='pendiente' (RN4).
-- Docentes y admin pueden crear en cualquier estado.
-- =============================================================================

create or replace function public.reservas_force_estado_externo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rol public.rol_usuario;
begin
  select rol into v_rol from public.perfiles where id = new.usuario_id;
  if v_rol = 'externo' and new.estado <> 'pendiente' then
    new.estado := 'pendiente';
  end if;
  new.es_externa := (v_rol = 'externo');
  return new;
end;
$$;

drop trigger if exists trg_reservas_force_estado_externo on public.reservas;
create trigger trg_reservas_force_estado_externo
  before insert on public.reservas
  for each row execute function public.reservas_force_estado_externo();