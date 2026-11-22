# exportar-pdf

**Propósito:** Generar PDF de un reporte y entregarlo vía URL firmada (RF30).

## Endpoint

- `POST /functions/v1/exportar-pdf`
- Auth: admin o rector.

## Payload

```json
{
  "reporte": "ocupacion" | "inventario" | "novedades",
  "parametros": { "desde": "2026-01-01", "hasta": "2026-07-20" }
}
```

## Estado actual

Skeleton. Dependencias: `pdf-lib` (recomendado, sin Chromium). Bucket `reportes/` debe existir en Storage.
Próxima tarea SDD: `feat(reportes): RF30 PDF`.