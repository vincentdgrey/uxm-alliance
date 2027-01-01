-- ============================================================================
-- Registro publico de visitas diarias (UXM)
-- Proyecto Supabase: tcieolcwgisuftkyzuji
--
-- Idempotente y seguro para reejecutar. Mantiene public.visitors cerrada a
-- acceso directo (sin SELECT/INSERT/UPDATE/DELETE para anon ni authenticated)
-- y habilita unicamente la RPC public.register_uxm_visit(...) para insertar
-- filas saneadas. El pais se obtiene en servidor desde cf-ipcountry (Cloudflare).
--
-- Requiere haber aplicado antes (o tener la tabla public.visitors creada):
--   db/supabase/alliance-public-api.sql
-- Ejecutar completo en el SQL Editor de Supabase como rol postgres.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Tabla cerrada a acceso directo y RLS activo
-- ---------------------------------------------------------------------------
alter table public.visitors enable row level security;
revoke all on table public.visitors from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Rol de minimo privilegio uxm_rpc_owner (compartido con la API de Alianza)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'uxm_rpc_owner') then
    create role uxm_rpc_owner nologin noinherit nobypassrls;
  end if;
end
$$;

grant usage  on schema public to uxm_rpc_owner;
grant create on schema public to uxm_rpc_owner;
grant uxm_rpc_owner to postgres with set true, inherit true;

alter default privileges for role uxm_rpc_owner in schema public
  revoke execute on functions from anon, authenticated;

-- Solo INSERT sobre las columnas de entrada (uuid y created_at usan sus defaults).
-- Sin SELECT: nadie puede leer las visitas a traves de esta funcion ni del rol.
grant insert (page_url, referrer, language, country, browser, device, os, path)
  on table public.visitors to uxm_rpc_owner;

drop policy if exists uxm_rpc_insert_visitors on public.visitors;
create policy uxm_rpc_insert_visitors on public.visitors
  for insert to uxm_rpc_owner
  with check (true);

-- ---------------------------------------------------------------------------
-- 3. Asegurar que la funcion existente pertenece a uxm_rpc_owner (pre-SET ROLE)
--    Evita 42501: must be owner of function al usar CREATE OR REPLACE.
--    Se busca por firma de tipos (to_regprocedure), sin depender de los nombres.
-- ---------------------------------------------------------------------------
do $$
declare
  v_func_oid oid;
  v_owner text;
begin
  v_func_oid := to_regprocedure('public.register_uxm_visit(text,text,text,text,text,text,text)');

  if v_func_oid is not null then
    select r.rolname into v_owner
    from pg_proc p
    join pg_roles r on r.oid = p.proowner
    where p.oid = v_func_oid;

    if v_owner is not null and v_owner <> 'uxm_rpc_owner' then
      execute 'alter function public.register_uxm_visit(text,text,text,text,text,text,text) owner to uxm_rpc_owner';
    end if;
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 4. Crear/reemplazar la funcion bajo el rol uxm_rpc_owner
-- ---------------------------------------------------------------------------
set role uxm_rpc_owner;

create or replace function public.register_uxm_visit(
  p_page_url text default null,
  p_referrer text default null,
  p_language text default null,
  p_path text default null,
  p_browser text default null,
  p_device text default null,
  p_os text default null
)
returns void
language plpgsql
security definer
set search_path = ''
set statement_timeout = '5s'
as $$
declare
  v_path text;
  v_headers jsonb;
  v_country text;
begin
  v_path := nullif(left(btrim(coalesce(p_path, '')), 300), '');

  -- Solo rutas internas que empiezan por '/'. Si no, retorna sin insertar.
  if v_path is null or left(v_path, 1) <> '/' then
    return;
  end if;

  -- cf-ipcountry la inyecta Cloudflare en el borde de Supabase.
  -- El cliente no envia el pais; si la cabecera falta o es invalida queda NULL.
  v_headers := nullif(current_setting('request.headers', true), '')::jsonb;
  v_country := v_headers ->> 'cf-ipcountry';

  if v_country is not null and v_country ~ '^[A-Za-z]{2}$' then
    v_country := upper(v_country);
  else
    v_country := null;
  end if;

  insert into public.visitors (
    page_url, referrer, language, country, browser, device, os, path
  ) values (
    nullif(left(btrim(coalesce(p_page_url, '')), 500), ''),
    nullif(left(btrim(coalesce(p_referrer, '')), 500), ''),
    nullif(left(btrim(coalesce(p_language, '')), 35), ''),
    v_country,
    nullif(left(btrim(coalesce(p_browser, '')), 60), ''),
    nullif(left(btrim(coalesce(p_device, '')), 20), ''),
    nullif(left(btrim(coalesce(p_os, '')), 40), ''),
    v_path
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Permisos de ejecucion: solo anon (la web no usa sesiones authenticated)
-- ---------------------------------------------------------------------------
revoke all on function public.register_uxm_visit(text,text,text,text,text,text,text) from public;
revoke all on function public.register_uxm_visit(text,text,text,text,text,text,text) from anon, authenticated;
grant execute on function public.register_uxm_visit(text,text,text,text,text,text,text) to anon;

-- ---------------------------------------------------------------------------
-- 6. Cierre: volver a postgres, retirar permisos temporales y refrescar PostgREST
-- ---------------------------------------------------------------------------
reset role;

revoke create on schema public from uxm_rpc_owner;
revoke uxm_rpc_owner from postgres;

notify pgrst, 'reload schema';

-- ============================================================================
-- 7. Verificaciones manuales (ejecutar a mano en SQL Editor si se desea)
-- ============================================================================
-- 7.1 Ultimas visitas registradas (country = cf-ipcountry en mayusculas o NULL):
--   select created_at, path, language, country, browser, device, os
--   from public.visitors
--   order by created_at desc
--   limit 10;
--
-- 7.2 La funcion pertenece a uxm_rpc_owner y la sesion volvio a postgres:
--   select p.proname, r.rolname, r.rolbypassrls, r.rolcanlogin, p.prosecdef, p.proconfig
--   from pg_proc p
--   join pg_namespace n on n.oid = p.pronamespace
--   join pg_roles r on r.oid = p.proowner
--   where n.nspname = 'public' and p.proname = 'register_uxm_visit';
--   select current_user;
--
-- 7.3 Simular una llamada sin cabeceras (no debe fallar y country queda NULL):
--   select public.register_uxm_visit('/uxm-alliance/', 'https://example.com/', 'es-ES', '/uxm-alliance/', 'Chrome 131', 'desktop', 'Windows');
