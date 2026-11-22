# aprobar-reserva-externa

**Propósito:** Aprobar o rechazar una reserva creada por un usuario externo (RN4).

**RF / RN cubiertos:** RF24, RN4.

## Endpoint

- **Método:** `POST`
- **Auth:** Bearer token de admin o rector.

## Payload

```json
{
  "reserva_id": "uuid",
  "aprobar": true,
  "observacion": "Aprobada para el ciclo ADSO 36"
}
```

## Estado actual

Skeleton. Falta UPDATE transaccional + notificación al solicitante.
Próxima tarea SDD: `feat(reservas): RF24 aprobar externa`.