# validar-reserva

**Propósito:** Crear una reserva validando que no se solape con otras reservas activas del mismo espacio.

**RF / RN cubiertos:** RF11, RN3.

## Endpoint

- **Método:** `POST`
- **URL (local):** `http://127.0.0.1:54321/functions/v1/validar-reserva`
- **URL (prod):** `https://<project-ref>.functions.supabase.co/validar-reserva`
- **Auth:** Bearer token del usuario que solicita.

## Payload

```json
{
  "espacio_id": "uuid",
  "fecha_inicio": "2026-07-20T08:00:00Z",
  "fecha_fin":    "2026-07-20T10:00:00Z",
  "motivo":       "Clase de ADSO 36"
}
```

## Respuestas

- `200` — Validación OK, reserva creada.
- `400` — Payload inválido.
- `409` — Solapamiento con otra reserva activa.
- `500` — Error interno.

## Estado actual

Skeleton funcional. Valida payload y consulta conflictos usando el índice GiST.
Falta:

1. Función SQL `reservas_solapa(espacio_id, inicio, fin)` en una nueva migración.
2. `INSERT` final con `auth.uid()` y `comprobante_codigo` generado.
3. Validación contra `public.configuracion_sistema` (RF25 horarios globales).

Próxima tarea SDD: `feat(reservas): RN3 validar solapamientos`.