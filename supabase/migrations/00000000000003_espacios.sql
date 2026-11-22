-- =============================================================================
-- 00000000000003_espacios.sql
-- Espacios físicos reservables: aulas, laboratorios, auditorios, etc.
-- Cubre RF07–RF13.
-- =============================================================================

create table if not exists public.espacios (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  ubicacion    text not null,
  capacidad    integer not null check (capacidad > 0),
  tipo         public.tipo_espacio not null default 'otro',
  estado       public.estado_espacio not null default 'activo',
  descripcion  text,
  -- Auditoría
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.perfiles(id) on delete set null,
  updated_by   uuid references public.perfiles(id) on delete set null
);

comment on table public.espacios is
  'Catálogo de espacios físicos reservables (RF07–13). Soft delete vía estado=inactivo.';

comment on column public.espacios.estado is
  'activo: reservable; inactivo: retirado del catálogo; en_mantenimiento: temporalmente no reservable.';

-- Índices de consulta frecuente
create index if not exists idx_espacios_estado on public.espacios (estado);
create index if not exists idx_espacios_tipo on public.espacios (tipo);
create index if not exists idx_espacios_nombre on public.espacios (nombre);

-- Trigger updated_at
drop trigger if exists trg_espacios_updated_at on public.espacios;
create trigger trg_espacios_updated_at
  before update on public.espacios
  for each row execute function public.set_updated_at();