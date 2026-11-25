-- Seed de DESARROLLO (Anexo B) adaptado al esquema real. Nunca en produccion.
-- Contrasena de todos los usuarios de prueba: Nexora-dev-2026!
-- perfiles.correo_contacto guarda el correo de la cuenta (el de auth.users no es legible por RLS).
do $$
declare u record;
begin
  for u in select * from (values
    ('00000000-0000-4000-8000-000000000001'::uuid, 'camila.torres@sena.edu.co', 'Camila Torres', 'admin', null),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'laura.gomez@sena.edu.co',   'Laura Gómez',   'rector', null),
    ('00000000-0000-4000-8000-000000000003'::uuid, 'carlos.perez@sena.edu.co',  'Carlos Pérez',  'docente', null),
    ('00000000-0000-4000-8000-000000000004'::uuid, 'julian.ortiz@sena.edu.co',  'Julián Ortiz',  'personal', null),
    ('00000000-0000-4000-8000-000000000005'::uuid, 'contacto@fundacioneducar.example', 'Fundación Educar (contacto)', 'externo', 'Fundación Educar')
  ) as t(id, correo, nombre, rol, org)
  loop
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.correo,
      crypt('Nexora-dev-2026!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('nombre_completo', u.nombre),
      now(), now(), '', '', '', '')
    on conflict (id) do nothing;

    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.correo,
      jsonb_build_object('sub', u.id::text, 'email', u.correo, 'email_verified', true),
      'email', now(), now(), now())
    on conflict do nothing;

    insert into public.perfiles (id, nombre_completo, correo_contacto, rol, activo, institucion)
    values (u.id, u.nombre, u.correo, u.rol::public.rol_usuario, true, u.org)
    on conflict (id) do update set nombre_completo = excluded.nombre_completo, correo_contacto = excluded.correo_contacto,
      rol = excluded.rol, activo = true, institucion = excluded.institucion;
  end loop;
end $$;

insert into public.espacios (nombre, tipo, ubicacion, capacidad, estado, descripcion)
select v.nombre, v.tipo::public.tipo_espacio, v.ubicacion, v.capacidad, v.estado::public.estado_espacio, ''
from (values
  ('Aula 301 – Bloque A', 'aula', 'Bloque A, piso 3', 40, 'activo'),
  ('Aula 205 – Bloque A', 'aula', 'Bloque A, piso 2', 35, 'activo'),
  ('Aula 108 – Bloque B', 'aula', 'Bloque B, piso 1', 30, 'inactivo'),
  ('Laboratorio de Redes y Telecomunicaciones', 'laboratorio', 'Bloque B, piso 1', 24, 'activo'),
  ('Laboratorio de Desarrollo de Software', 'laboratorio', 'Bloque B, piso 1', 24, 'activo'),
  ('Sala de Cómputo 2', 'sala_computo', 'Bloque C, piso 2', 30, 'activo'),
  ('Auditorio Principal', 'auditorio', 'Bloque Central', 180, 'activo'),
  ('Sala de Juntas Coordinación ADSO', 'sala_reuniones', 'Por definir', 12, 'activo') -- PROPUESTA: ubicacion y capacidad por definir
) as v(nombre, tipo, ubicacion, capacidad, estado)
where not exists (select 1 from public.espacios e where lower(e.nombre) = lower(v.nombre) and e.ubicacion = v.ubicacion);

-- inventario_items guarda una sola "cantidad" (la actual). La cantidad esperada del Anexo B se resuelve en la semana 10.
insert into public.inventario_items (espacio_id, nombre, categoria, cantidad, estado)
select e.id, v.item, v.categoria, v.cantidad, v.estado
from (values
  ('Laboratorio de Redes y Telecomunicaciones', 'Computador de escritorio', 'Cómputo', 24, 'disponible'),
  ('Laboratorio de Redes y Telecomunicaciones', 'Switch Cisco 24 puertos', 'Redes', 4, 'disponible'),
  ('Laboratorio de Redes y Telecomunicaciones', 'Router MikroTik', 'Redes', 6, 'disponible'),
  ('Laboratorio de Redes y Telecomunicaciones', 'Patch panel 24 puertos', 'Redes', 2, 'en_reparacion'),
  ('Aula 301 – Bloque A', 'Silla ergonómica', 'Mobiliario', 40, 'disponible'),
  ('Sala de Cómputo 2', 'Mouse inalámbrico', 'Cómputo', 28, 'faltante'),
  ('Auditorio Principal', 'Videobeam Epson', 'Audiovisual', 1, 'danado'),
  ('Sala de Juntas Coordinación ADSO', 'Proyector portátil', 'Audiovisual', 1, 'en_reparacion')
) as v(espacio, item, categoria, cantidad, estado)
join public.espacios e on lower(e.nombre) = lower(v.espacio)
where not exists (select 1 from public.inventario_items i where i.espacio_id = e.id and lower(i.nombre) = lower(v.item));

-- El seed no debe dejar historial de auditoria de usuarios.
delete from public.usuario_historial;
