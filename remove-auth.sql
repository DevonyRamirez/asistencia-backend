-- Ejecutar solo si ya se aplico una version anterior del esquema
-- que contenia autenticacion local.
begin;
drop table if exists public.users;
commit;