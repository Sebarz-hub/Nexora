# RBAC — Matriz de roles y permisos

> Cuatro roles de usuario + el rol `sistema` para procesos automáticos. Las reglas se imponen en **dos capas** que deben coincidir:
>
> 1. **Postgres RLS** (`supabase/migrations/00000000000009_rls_policies.sql`) — fuente de verdad, aplicada a REST/Realtime/Edge Functions.
> 2. **UI** (ocultar/mostrar controles en `apps/web/app/(dashboard)/**`) — solo para UX, nunca como mecanismo de seguridad.

## Roles

| Rol | Descripción | Quién |
|-----|-------------|-------|
| `admin` | Control total del sistema. Único que puede gestionar usuarios y parametrización. | Administrador SENA / coordinador |
| `docente` | Reserva espacios para sus clases, consulta inventario de sus espacios, registra novedades. | Docentes |
| `rector` | Visualización amplia para toma de decisiones: reportes, estadísticas, auditoría. | Rectores / directivos |
| `externo` | Puede solicitar reservas (entran como `pendiente` y requieren aprobación). | Usuarios invitados (RF24, RN4) |
| `sistema` | No es un rol de `auth.users`. Representa procesos automáticos (cron, Edge Functions con `service_role`). | pg_cron, Edge Functions |

> **Decisión de diseño:** `auth.users` de Supabase gestiona credenciales; `public.perfiles` extiende con los datos del dominio (rol, nombre, contacto, estado). Un usuario tiene **un** rol en `perfiles.rol` (1-1). Si en el futuro se necesita N-N, se introduce `public.usuario_roles`.

## Matriz rol × acción

> Leyenda: ✅ permitido · ❌ denegado · 🔶 condicional · ⏱ solo lectura

| RF | Acción | admin | docente | rector | externo | sistema |
|----|--------|:-----:|:-------:|:------:|:-------:|:-------:|
| RF01 | Crear usuario | ✅ | ❌ | ❌ | ❌ | ⏱ seed |
| RF02 | Editar usuario | ✅ | 🔶 solo sí mismo (datos básicos) | ❌ | 🔶 solo sí mismo | ❌ |
| RF03 | Desactivar usuario | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF04 | Cambiar rol | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF05 | Recuperar contraseña | ✅ | ✅ | ✅ | ✅ | ❌ |
| RF06 | Auditar sesiones | ✅ | 🔶 propias | ✅ | 🔶 propias | ⏱ escribe |
| RF07 | Listar espacios | ✅ todos | ✅ activos | ✅ todos | ✅ activos | ⏱ |
| RF08 | Crear espacio | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF09 | Editar espacio | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF10 | Cambiar estado espacio | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF11 | Crear reserva | ✅ | ✅ (confirmada directo) | ✅ | ✅ (estado `pendiente`) | ❌ |
| RF12 | Aprobar reserva externa | ✅ | ❌ | 🔶 lectura | ❌ | ✅ via EF |
| RF13 | Cancelar reserva | ✅ cualquiera | 🔶 propia en `pendiente`/`confirmada` | ✅ propias | 🔶 propia en `pendiente` | ✅ via EF |
| RF14 | Listar inventario | ✅ | ✅ (de sus espacios reservados) | ✅ todos | ❌ | ⏱ |
| RF15 | Crear item inventario | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF16 | Editar item | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF17 | Cambiar estado item | ✅ | ✅ (dentro de su reserva) | ❌ | ❌ | ❌ |
| RF18 | Ajustar cantidad | ✅ | 🔶 con justificación | ❌ | ❌ | ❌ |
| RF19 | Registrar novedad | ✅ | ✅ (en sus reservas/espacios) | ❌ | 🔶 solo reporte | ❌ |
| RF20 | Ver historial | ✅ | 🔶 propios items | ✅ todos | ❌ | ⏱ |
| RF21 | Ver agenda propia | ✅ | ✅ | ✅ | ✅ | ⏱ |
| RF22 | Ver agenda institucional | ✅ | ❌ | ✅ | ❌ | ⏱ |
| RF23 | Finalizar reserva vencida | ❌ (UI) | ❌ | ❌ | ❌ | ✅ EF |
| RF24 | Aprobar externa | ✅ | ❌ | 🔶 lectura | ❌ | ✅ EF |
| RF25 | Configurar horarios/reglas | ✅ | ❌ | ❌ | ❌ | ❌ |
| RF26 | Reporte ocupación | ✅ | ❌ | ✅ | ❌ | ✅ EF |
| RF27 | Reporte inventario | ✅ | ❌ | ✅ | ❌ | ✅ EF |
| RF28 | Reporte novedades | ✅ | ❌ | ✅ | ❌ | ✅ EF |
| RF29 | Dashboard KPIs | ✅ | ✅ (filtrado a su alcance) | ✅ | 🔶 limitados | ❌ |
| RF30 | Exportar PDF/Excel | ✅ | ❌ | ✅ | ❌ | ✅ EF |

## Reglas RLS clave (extracto)

> Estas políticas viven en `supabase/migrations/00000000000009_rls_policies.sql`. Ejemplo para `reservas`:

```sql
-- Admin: CRUD total
create policy reservas_admin_all on public.reservas
  for all to authenticated
  using (
    exists(select 1 from public.perfiles
           where id = auth.uid() and rol = 'admin')
  )
  with check (
    exists(select 1 from public.perfiles
           where id = auth.uid() and rol = 'admin')
  );

-- Docente: ve y edita las suyas
create policy reservas_docente_select on public.reservas
  for select to authenticated
  using (
    usuario_id = auth.uid()
    or exists(select 1 from public.perfiles
              where id = auth.uid() and rol in ('docente','rector','admin'))
  );

-- Externo: solo inserta (estado forzado a 'pendiente' en trigger)
create policy reservas_externo_insert on public.reservas
  for insert to authenticated
  with check (
    usuario_id = auth.uid()
    and exists(select 1 from public.perfiles
               where id = auth.uid() and rol = 'externo')
  );
```

## Edge Functions y `service_role`

Las funciones `validar-reserva`, `finalizar-reservas-vencidas`, `aprobar-reserva-externa`, `reporte-*` y `exportar-*` usan el cliente `service_role` para **omitir RLS a propósito**, ya que actúan en nombre del sistema. La política RLS no aplica, pero la lógica de negocio en TypeScript sí valida:

- `validar-reserva` recibe el `userId` por claim JWT y verifica rol antes de proceder.
- `finalizar-reservas-vencidas` solo actualiza reservas con `fecha_fin < now()`.
- `aprobar-reserva-externa` solo modifica reservas en estado `pendiente`.

## Notas operativas

- **Anon (no autenticado)** sin policies → acceso denegado en todas las tablas.
- **`rector`** no es lo mismo que `admin`: rector ve, no edita (excepto sus reservas propias).
- **Soft delete**: `public.perfiles.activo` controla visibilidad; las FK respetan el campo.
- **`updated_at`**: trigger genérico `set_updated_at()` aplica a todas las tablas que lo definan.
- **`created_by` / `updated_by`**: se rellenan con `auth.uid()` desde Server Actions / Edge Functions.