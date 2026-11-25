# Decisiones - ajuste al esquema real (agregar al final de docs/DECISIONES.md)

- D-22 espacios usa la columna `estado` (activo, inactivo, en_mantenimiento), no `activo` boolean (C-06). Solo un espacio `activo` se puede reservar (PR-3). El formulario ofrece los tres estados.
- D-23 perfiles no tiene `correo`. Se usa `correo_contacto` como correo de la cuenta (se llena al crear el usuario y en el seed). El correo de auth.users no es legible por RLS.
- D-24 perfiles ya tenia `institucion`; se usa para la organizacion de los externos y se elimino la columna `organizacion` que agregaba la 012. En formularios y esquemas Zod el campo se sigue llamando `organizacion`; el mapeo a `institucion` esta en las Server Actions.
- D-25 reservas guarda fecha_inicio/fecha_fin. La 012 agrega `rango` como columna generada y la restriccion EXCLUDE (pendiente y confirmada). RN3 no estaba garantizada en la BD antes de esto.
- D-26 notificaciones (006) se conserva con sus columnas (mensaje, fecha, metadata). Se reemplaza notificaciones_self (ALL) por lectura propia y UPDATE solo de `leida`.
- D-27 tipo_espacio tiene dos valores extra de origen (sala_informatica, otro). Se muestran con etiqueta pero el formulario ofrece solo los cinco del cap. 7.
- D-28 Cambiar un espacio de activo a otro estado se bloquea si tiene reservas vigentes o futuras, tanto en el boton como en el formulario (PROPUESTA).

## Pendiente para la semana 10
- inventario_items solo tiene `cantidad` (sin cantidad_esperada/actual) y `estado` es text, no el enum estado_item. Migracion 014: agregar cantidad_esperada, validar estado con el enum o un CHECK, y triggers de historial y faltante (RF14 a RF20).
- tipo_movimiento_inventario ya existe como enum: revisar si hay tabla de movimientos antes de crear inventario_historial.
