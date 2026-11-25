-- Paso 1 de la semana 8: ejecuta esto en el SQL Editor (o psql) y compara con el cap. 7.
select 'enum' as tipo, t.typname as nombre, string_agg(e.enumlabel, ', ' order by e.enumsortorder) as detalle
  from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace
 where n.nspname = 'public' group by t.typname
union all
select 'columna', table_name || '.' || column_name, data_type || coalesce(' (' || udt_name || ')', '') || case when is_nullable = 'NO' then ' not null' else '' end
  from information_schema.columns where table_schema = 'public'
union all
select 'constraint', conrelid::regclass::text || '.' || conname, pg_get_constraintdef(oid)
  from pg_constraint where connamespace = 'public'::regnamespace
union all
select 'rls', c.relname, case when c.relrowsecurity then 'RLS activa' else 'SIN RLS' end
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
union all
select 'politica', tablename || '.' || policyname, cmd || ' -> ' || coalesce(qual, '') || ' / ' || coalesce(with_check, '')
  from pg_policies where schemaname = 'public'
order by 1, 2;
