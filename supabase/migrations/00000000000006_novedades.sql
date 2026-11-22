-- =============================================================================
-- 00000000000006_novedades.sql
-- Novedades registradas sobre espacios o items (RF19).
-- =============================================================================

create table if not exists public.novedades (
  id            uuid primary key default gen_random_uuid(),
  reserva_id    uuid references public.reservas(id) on delete set null,
  espacio_id    uuid not null references public.espacios(id) on delete cascade,
  usuario_id    uuid not null references public.perfiles(id) on delete restrict,
  item_id       uuid references public.inventario_items(id) on delete set null,
  tipo_novedad  public.tipo_novedad not null,
  descripcion   text not null,
  fecha         timestamptz not null default now(),
  resuelta      boolean not null default false,
  resuelta_por  uuid references public.perfiles(id) on delete set null,
  fecha_resolucion timestamptz
);

comment on table public.novedades is
  'Novedades registradas durante una reserva o fuera de ella (RF19).';

create index if not exists idx_novedades_espacio_fecha
  on public.novedades (espacio_id, fecha desc);

create index if not exists idx_novedades_tipo
  on public.novedades (tipo_novedad);

create index if not exists idx_novedades_resuelta
  on public.novedades (resuelta)
  where resuelta = false;

-- =============================================================================
-- Notificaciones in-app (RF25).
-- =============================================================================

create table if not exists public.notificaciones (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.perfiles(id) on delete cascade,
  tipo        text not null,
  mensaje     text not null,
  leida       boolean not null default false,
  fecha       timestamptz not null default now(),
  metadata    jsonb
);

comment on table public.notificaciones is
  'Bandeja de notificaciones in-app (RF25).';

create index if not exists idx_notificaciones_usuario_leida
  on public.notificaciones (usuario_id, leida, fecha desc);