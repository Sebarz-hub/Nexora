-- 011: conciliar enums con el modelo unificado v2.0 (cap. 7).
-- Solo enums. Postgres no permite usar un valor de enum recien agregado dentro
-- de la misma transaccion, por eso el resto de la conciliacion va en la 012.
do $$
declare
  e record;
  v text;
begin
  for e in
    select * from (values
      ('rol_usuario',     array['admin','rector','docente','personal','externo']),
      ('tipo_espacio',    array['aula','laboratorio','sala_computo','auditorio','sala_reuniones']),
      ('estado_item',     array['disponible','danado','en_reparacion','faltante']),
      ('tipo_novedad',    array['faltante','sobrante','dano','inconsistencia']),
      ('estado_novedad',  array['pendiente','resuelta']),
      ('tipo_reserva',    array['interna','externa']),
      ('estado_reserva',  array['pendiente','confirmada','rechazada','cancelada','finalizada'])
    ) as t(nombre, valores)
  loop
    if not exists (
      select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
      where t.typname = e.nombre and n.nspname = 'public'
    ) then
      execute format('create type public.%I as enum (%s)', e.nombre,
        (select string_agg(quote_literal(x), ',') from unnest(e.valores) x));
    else
      foreach v in array e.valores loop
        execute format('alter type public.%I add value if not exists %L', e.nombre, v);
      end loop;
    end if;
  end loop;
end $$;
-- Nota: un enum existente con valores sobrantes (ej. 'estudiante') no se puede
-- limpiar con ALTER TYPE; se ignoran en la app (ver docs/DECISIONES.md, D-03).
