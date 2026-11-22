-- =============================================================================
-- 00000000000007_sesiones.sql
-- (Reservado) Este número se reservó en la planificación inicial pero la tabla
-- ya quedó creada en 00000000000002_usuarios.sql.
-- Esta migración queda como punto de extensión para futuras columnas de
-- auditoría (geolocalización, fingerprint, etc.).
-- =============================================================================

-- Sin cambios. Marcador para historial.
select now() as marker_sesiones_extension;