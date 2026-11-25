set check_function_bodies = off;
create extension if not exists btree_gist;
-- =============================================================================
-- 00000000000000_init.sql
-- Inicialización: extensiones y enums base.
-- =============================================================================

-- Extensiones necesarias.
-- pgcrypto: gen_random_uuid() y hashing.
-- uuid-ossp: operadores UUID adicionales (opcional pero estándar).
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- =============================================================================
-- Enums de dominio
-- =============================================================================

-- Roles reconocidos por el sistema.
-- docente: usuarios internos con permisos académicos.
-- rector:   directivos con visibilidad amplia.
-- admin:    control total.
-- externo:  usuarios invitados; sus reservas entran como 'pendiente' (RN4).
create type public.rol_usuario as enum (
  'admin',
  'docente',
  'rector',
  'externo'
);

-- Ciclo de vida de una reserva.
-- pendiente:   creada por externo; requiere aprobación (RF24, RN4).
-- confirmada:  validada (RN3) y activa.
-- cancelada:   anulada por el solicitante o admin.
-- finalizada:  pasó su fecha_fin (RF23, RN8).
-- rechazada:   pendiente denegada por admin/rector.
create type public.estado_reserva as enum (
  'pendiente',
  'confirmada',
  'cancelada',
  'finalizada',
  'rechazada'
);

-- Estados de un espacio.
-- activo:            disponible para reservar.
-- inactivo:          retirado del catálogo (soft delete).
-- en_mantenimiento:  temporalmente no reservable.
create type public.estado_espacio as enum (
  'activo',
  'inactivo',
  'en_mantenimiento'
);

-- Tipos de espacio relevantes para instituciones educativas.
create type public.tipo_espacio as enum (
  'aula',
  'laboratorio',
  'auditorio',
  'sala_informatica',
  'sala_reuniones',
  'otro'
);

-- Tipos de novedad registrada sobre un espacio o item.
-- dano:           daño físico que requiere mantenimiento.
-- faltante:       ausencia de un item esperado.
-- sobrante:       item no catalogado.
-- inconsistencia: discrepancia entre lo registrado y lo observado.
create type public.tipo_novedad as enum (
  'dano',
  'faltante',
  'sobrante',
  'inconsistencia'
);

-- Tipos de cambio registrados en inventario_historial.
create type public.tipo_movimiento_inventario as enum (
  'alta',
  'baja',
  'ajuste',
  'traslado',
  'reserva',
  'devolucion'
);

-- =============================================================================
-- Utilidades
-- =============================================================================

-- Trigger genérico que mantiene updated_at al día.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Trigger genérico: asigna NEW.updated_at = now() antes de UPDATE.';

-- Función auxiliar: rol del usuario actual a partir de public.perfiles.
create or replace function public.auth_rol()
returns public.rol_usuario
language sql
stable
security definer
set search_path = public
as $$
  select rol from public.perfiles where id = auth.uid();
$$;

comment on function public.auth_rol() is
  'Devuelve el rol del usuario autenticado. NULL si no hay perfil.';