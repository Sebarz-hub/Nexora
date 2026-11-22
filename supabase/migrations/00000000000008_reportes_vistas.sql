-- =============================================================================
-- 00000000000008_reportes_vistas.sql
-- Vistas y vistas materializadas para reportes (RF26–RF28, RNF08 < 10 s).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- vw_ocupacion_espacios: porcentaje de ocupación por espacio en un período.
-- Fuente: reservas en estado confirmada o finalizada.
-- -----------------------------------------------------------------------------
create or replace view public.vw_ocupacion_espacios as
select
  e.id            as espacio_id,
  e.nombre,
  e.tipo,
  e.estado,
  count(r.id) filter (where r.estado in ('confirmada', 'finalizada')) as reservas_totales,
  coalesce(sum(
    extract(epoch from (r.fecha_fin - r.fecha_inicio)) / 3600.0
  ) filter (where r.estado in ('confirmada', 'finalizada')), 0) as horas_ocupadas
from public.espacios e
left join public.reservas r on r.espacio_id = e.id
group by e.id, e.nombre, e.tipo, e.estado;

comment on view public.vw_ocupacion_espacios is
  'Ocupación agregada por espacio (RF26). Refresca en cada lectura; usar materialized para RNF08 estricto.';

-- -----------------------------------------------------------------------------
-- vw_estado_inventario: snapshot por item con totales por categoría y espacio.
-- -----------------------------------------------------------------------------
create or replace view public.vw_estado_inventario as
select
  i.id              as item_id,
  i.nombre,
  i.categoria,
  i.cantidad,
  i.estado,
  i.espacio_id,
  e.nombre          as espacio_nombre,
  i.updated_at
from public.inventario_items i
join public.espacios e on e.id = i.espacio_id;

comment on view public.vw_estado_inventario is
  'Snapshot de inventario con su espacio (RF27). Vista plana; base para exportar.';

-- -----------------------------------------------------------------------------
-- vw_novedades: novedades con joins para filtros de reporte (RF28).
-- -----------------------------------------------------------------------------
create or replace view public.vw_novedades as
select
  n.id,
  n.tipo_novedad,
  n.descripcion,
  n.fecha,
  n.resuelta,
  n.fecha_resolucion,
  n.espacio_id,
  e.nombre          as espacio_nombre,
  n.usuario_id,
  p.nombre_completo as usuario_nombre,
  n.item_id
from public.novedades n
join public.espacios e on e.id = n.espacio_id
left join public.perfiles p on p.id = n.usuario_id;

comment on view public.vw_novedades is
  'Novedades con joins listos para filtros por fecha/espacio/tipo (RF28).';

-- -----------------------------------------------------------------------------
-- configuracion_sistema: parámetros globales editables por admin (RF25).
-- clave/valor con valor jsonb para extensibilidad.
-- -----------------------------------------------------------------------------
create table if not exists public.configuracion_sistema (
  clave        text primary key,
  valor        jsonb not null,
  descripcion  text,
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.perfiles(id) on delete set null
);

comment on table public.configuracion_sistema is
  'Parámetros del sistema (RF25): horarios globales, capacidad máxima, etc. Editable solo por admin.';

-- Seed de parámetros por defecto (idempotente).
insert into public.configuracion_sistema (clave, valor, descripcion) values
  ('horario.reservas.inicio', jsonb_build_object('hora', 6, 'minuto', 0), 'Hora mínima de inicio de reserva.'),
  ('horario.reservas.fin',    jsonb_build_object('hora', 22, 'minuto', 0), 'Hora máxima de fin de reserva.'),
  ('reservas.duracion_max_horas', jsonb_build_object('valor', 8), 'Duración máxima de una reserva en horas.'),
  ('reservas.antelacion_min_horas', jsonb_build_object('valor', 1), 'Antelación mínima para reservar (horas).')
on conflict (clave) do nothing;

drop trigger if exists trg_configuracion_sistema_updated_at on public.configuracion_sistema;
create trigger trg_configuracion_sistema_updated_at
  before update on public.configuracion_sistema
  for each row execute function public.set_updated_at();