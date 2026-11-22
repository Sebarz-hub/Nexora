# reporte-ocupacion

**Propósito:** Reporte de ocupación de espacios (RF26). Cumple RNF08 < 10 s con materialized views.

**Latencia objetivo:** < 10 s para 12 meses de datos.

## Endpoint

- `GET /functions/v1/reporte-ocupacion?desde=YYYY-MM-DD&hasta=YYYY-MM-DD`
- Auth: admin o rector.

## Estado actual

Skeleton. Implementación real usa la vista `public.vw_ocupacion_espacios` (migration 08).
Próxima tarea SDD: `feat(reportes): RF26 ocupación`.