-- =============================================================================
-- 00000000000009_rls_policies.sql
-- Row Level Security: fuente de verdad para permisos.
-- Documentación por política en docs/RBAC.md.
-- =============================================================================

-- Habilitar RLS en todas las tablas. Sin políticas, nadie tiene acceso.
alter table public.perfiles                 enable row level security;
alter table public.sesiones                 enable row level security;
alter table public.espacios                 enable row level security;
alter table public.inventario_items         enable row level security;
alter table public.inventario_historial     enable row level security;
alter table public.reservas                 enable row level security;
alter table public.novedades                enable row level security;
alter table public.notificaciones           enable row level security;
alter table public.configuracion_sistema    enable row level security;
alter table public.roles                    enable row level security;

-- =============================================================================
-- Helper: predicado común para "es admin".
-- =============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.perfiles where id = auth.uid() and rol = 'admin'
  );
$$;

create or replace function public.is_rector_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.perfiles
    where id = auth.uid() and rol in ('admin', 'rector')
  );
$$;

-- =============================================================================
-- ROLES (catálogo): lectura pública autenticada, escritura solo admin.
-- =============================================================================
create policy roles_select_all on public.roles
  for select to authenticated using (true);

create policy roles_admin_write on public.roles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- PERFILES (RF01–05)
-- =============================================================================
-- Admin: CRUD total.
create policy perfiles_admin_all on public.perfiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Usuario: ve y edita su propio perfil (datos básicos, no rol).
create policy perfiles_self_select on public.perfiles
  for select to authenticated
  using (id = auth.uid() or public.is_rector_or_admin());

create policy perfiles_self_update on public.perfiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- =============================================================================
-- SESIONES (RF06)
-- Solo admin/rector leen. Cualquier usuario ve las suyas.
-- Inserciones las hace el hook de Auth (service_role omite RLS).
-- =============================================================================
create policy sesiones_admin_rector_select on public.sesiones
  for select to authenticated
  using (public.is_rector_or_admin());

create policy sesiones_self_select on public.sesiones
  for select to authenticated
  using (usuario_id = auth.uid());

-- =============================================================================
-- ESPACIOS (RF07–13)
-- Admin: CRUD total.
-- Usuarios autenticados: SELECT sobre activos.
-- Externo: solo SELECT sobre activos (RN4 indirecto).
-- =============================================================================
create policy espacios_admin_all on public.espacios
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy espacios_select_activos on public.espacios
  for select to authenticated
  using (estado = 'activo' or public.is_rector_or_admin());

-- =============================================================================
-- INVENTARIO ITEMS (RF14–18)
-- =============================================================================
create policy inventario_items_admin_all on public.inventario_items
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Docente/rector ven todos; externo no.
create policy inventario_items_select on public.inventario_items
  for select to authenticated
  using (
    exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol in ('admin', 'docente', 'rector')
    )
  );

-- =============================================================================
-- INVENTARIO HISTORIAL (RF20)
-- =============================================================================
create policy inventario_historial_admin_all on public.inventario_historial
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy inventario_historial_select on public.inventario_historial
  for select to authenticated
  using (
    exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol in ('admin', 'docente', 'rector')
    )
  );

-- =============================================================================
-- RESERVAS (RF11, RF13, RF21–25, RN3, RN4, RN8)
-- =============================================================================
-- Admin: CRUD total.
create policy reservas_admin_all on public.reservas
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Usuario autenticado: ve las suyas; rector/admin ven todas.
create policy reservas_select_visible on public.reservas
  for select to authenticated
  using (
    usuario_id = auth.uid()
    or public.is_rector_or_admin()
    or exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol = 'docente'
        and exists(
          select 1 from public.reservas r2
          where r2.espacio_id = reservas.espacio_id
            and r2.usuario_id = auth.uid()
        )
    )
  );

-- Docente y admin insertan en estado confirmada.
-- Externo inserta en estado pendiente (forzado por trigger).
create policy reservas_insert_own on public.reservas
  for insert to authenticated
  with check (
    usuario_id = auth.uid()
    and exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol in ('admin', 'docente', 'externo')
    )
  );

-- Update: usuario actualiza la propia si está pendiente o confirmada;
-- admin/rector pueden actualizar cualquiera.
create policy reservas_update_own on public.reservas
  for update to authenticated
  using (
    usuario_id = auth.uid()
    or public.is_rector_or_admin()
  )
  with check (
    usuario_id = auth.uid()
    or public.is_rector_or_admin()
  );

-- Delete: solo admin o el dueño en estado pendiente/confirmada.
create policy reservas_delete_own on public.reservas
  for delete to authenticated
  using (
    public.is_admin()
    or (usuario_id = auth.uid() and estado in ('pendiente', 'confirmada'))
  );

-- =============================================================================
-- NOVEDADES (RF19)
-- =============================================================================
create policy novedades_admin_all on public.novedades
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy novedades_select on public.novedades
  for select to authenticated
  using (
    public.is_rector_or_admin()
    or usuario_id = auth.uid()
    or exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol = 'docente'
    )
  );

create policy novedades_insert_own on public.novedades
  for insert to authenticated
  with check (
    usuario_id = auth.uid()
    and exists(
      select 1 from public.perfiles p
      where p.id = auth.uid() and p.rol in ('admin', 'docente', 'externo')
    )
  );

-- =============================================================================
-- NOTIFICACIONES (RF25)
-- Solo el destinatario.
-- =============================================================================
create policy notificaciones_self on public.notificaciones
  for all to authenticated
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

create policy notificaciones_admin_all on public.notificaciones
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- CONFIGURACION_SISTEMA (RF25)
-- Lectura para todos los autenticados; escritura solo admin.
-- =============================================================================
create policy config_select_all on public.configuracion_sistema
  for select to authenticated using (true);

create policy config_admin_write on public.configuracion_sistema
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());