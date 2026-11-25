select t.typname as enum, string_agg(e.enumlabel, ', ' order by e.enumsortorder) as valores
from pg_type t join pg_enum e on e.enumtypid = t.oid
group by t.typname order by t.typname;