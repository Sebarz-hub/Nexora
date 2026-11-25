# Decisiones - Semana 9 (agregar al final de docs/DECISIONES.md)

## Hechas
- D-12 Migracion 013: indice unico (lower(nombre), ubicacion) para RF09. Si ya hay duplicados, la migracion avisa y no falla; resuelvelos y crea el indice a mano.
- D-13 Historial de usuario en tabla propia usuario_historial (rol, activo, nombre, correo, organizacion) llenada por trigger security definer. Si el esquema ya tenia una tabla de auditoria general que cubre perfiles, decide si unificar; no se borro nada.
- D-14 Trigger nexora_bloquear_autoescalada: RLS no restringe columnas, asi que un trigger impide que un no admin cambie rol o activo en su propia fila. Con service role o SQL Editor (auth.uid() nulo) no aplica.
- D-15 Crear usuario = invitacion por correo con service role en Server Action (PROPUESTA). Requiere SMTP en Supabase, SUPABASE_SERVICE_ROLE_KEY y NEXT_PUBLIC_SITE_URL. Si falla el perfil, se borra el usuario de Auth.
- D-16 Correo institucional obligatorio para internos (@sena.edu.co, C-10); externos usan el suyo y deben tener organizacion.
- D-17 No se desactiva un espacio con reservas vigentes o futuras (pendiente o confirmada). PROPUESTA; la alternativa es cancelarlas en cascada.
- D-18 Un admin no puede desactivarse a si mismo; el ultimo admin queda protegido por el trigger de la semana 8.
- D-19 Confirmaciones con <dialog> nativo en lugar de shadcn/ui Dialog, para no sumar dependencias esta semana. Migrable luego sin cambiar la API de ConfirmDialog.
- D-20 Filtros de listas con formularios GET (sin JS): URL compartible y funciona sin hidratar.
- D-21 Un usuario desactivado queda bloqueado en la siguiente peticion porque el middleware lee perfiles.activo; su JWT sigue vigente hasta expirar pero no sirve para navegar.

## Pendiente
- Paginacion en /usuarios y /espacios cuando haya mas de ~100 filas.
- Mostrar en el detalle de espacio el aviso de items danados (PR-5): va en la pantalla de reserva (semana 11).
- Recuperar contrasena (/recuperar) y ultimo_acceso, arrastrados de la semana 8.
- Confirmar con el equipo: rector reserva?, multiples sedes (sede_id en espacios), cap. 14.

## Variables de entorno nuevas
SUPABASE_SERVICE_ROLE_KEY (solo servidor, nunca NEXT_PUBLIC_), NEXT_PUBLIC_SITE_URL
Dependencia: pnpm --filter web add server-only

## Probar
supabase db reset && pnpm --filter web vitest run
Manual: admin crea un docente, cambia su rol (modal), mira el historial, desactiva un espacio con reserva y confirma que se bloquea.
