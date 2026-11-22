-- =============================================================================
-- 00000000000004_inventario.sql
-- Items de inventario asociados a un espacio.
-- Cubre RF14–RF20.
-- =============================================================================

create table if not exists public.inventario_items (
  id           uuid primary key default gen_random_uuid(),
  espacio_id   uuid not null references public.espacios(id) on delete restrict,
  nombre       text not null,
  descripcion  text,
  categoria    text not null,
  cantidad     integer not null default 0 check (cantidad >= 0),
  estado       text not null default 'disponible',
  -- Auditoría
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.perfiles(id) on delete set null,
  updated_by   uuid references public.perfiles(id) on delete set null
);

comment on table public.inventario_items is
  'Items de inventario ligados a un espacio (RF14–20).';

comment on column public.inventario_items.cantidad is
  'Stock actual. Se modifica vía inventario_historial (RF20).';

create index if not exists idx_inventario_items_espacio
  on public.inventario_items (espacio_id);

create index if not exists idx_inventario_items_categoria
  on public.inventario_items (categoria);

-- Trigger updated_at
drop trigger if exists trg_inventario_items_updated_at on public.inventario_items;
create trigger trg_inventario_items_updated_at
  before update on public.inventario_items
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Historial de cambios de inventario (RF20).
-- Cada fila es un evento inmutable.
-- =============================================================================

create table if not exists public.inventario_historial (
  id             uuid primary key default gen_random_uuid(),
  item_id        uuid not null references public.inventario_items(id) on delete cascade,
  usuario_id     uuid references public.perfiles(id) on delete set null,
  tipo_cambio    public.tipo_movimiento_inventario not null,
  descripcion    text,
  valor_anterior jsonb,
  valor_nuevo    jsonb,
  fecha          timestamptz not null default now()
);

comment on table public.inventario_historial is
  'Bitácora inmutable de cambios en inventario (RF20). jsonb permite extensibilidad.';

create index if not exists idx_inventario_historial_item_fecha
  on public.inventario_historial (item_id, fecha desc);

create index if not exists idx_inventario_historial_usuario
  on public.inventario_historial (usuario_id);