-- API publica de solo lectura para la subpagina Alianza.
--
-- Uso: ejecutar este script en el SQL Editor de Supabase (proyecto
-- tcieolcwgisuftkyzuji). No requiere ningun cambio en el panel: la funcion
-- se crea en el esquema `public`, que ya esta expuesto en Data API.
--
-- Principios de seguridad aplicados:
--   1. El visitante del sitio usa la Publishable Key (`sb_publishable_...`),
--      que actua como el rol `anon`. Esa clave es publica por diseno.
--   2. Las tablas base NO se conceden a `anon`: no hay SELECT directo ni
--      escritura posible sobre `alliance_members`, `alliance_duel`, etc.
--   3. Toda la lectura pasa por `public.get_uxm_alliance_page()`, una funcion
--      `SECURITY DEFINER` que devuelve solo los campos publicos necesarios.
--   4. RLS queda activo en todas las tablas: sin GRANT no hay acceso, y sin
--      politica no hay filas. Las dos capas se aplican.
--   5. La Secret Key (`sb_secret_...`) no aparece en ningun sitio de este
--      repositorio: solo vive en GitHub Secrets para los workflows server-side.
--
-- Ejecutar en un solo bloque. Es idempotente: puede repetirse sin efecto.
--
-- ---------------------------------------------------------------------------
-- Estructura del script
--
--   1. RLS en todas las tablas.
--   2. Privilegios minimos: `anon` y `authenticated` pierden el acceso
--      directo a las tablas base.
--   3. Permisos por defecto: las tablas nuevas no se exponen solas.
--   4. Indices de apoyo.
--   5. Rol de minimo privilegio (`uxm_rpc_owner`) y sus permisos.
--   6. La funcion, creada bajo ese rol (`SET ROLE`).
--   7. Permisos de ejecucion: solo `anon`.
--   8. Cierre: se vuelve a `postgres` y se retiran los permisos temporales.
--   9. Verificaciones manuales.
--
-- No hay esquema `api` propio: la funcion vive en `public`, que ya esta
-- expuesto en Data API, y no requiere tocar el panel.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 0. Prefacio: verificacion del estado actual (solo lectura).
-- ---------------------------------------------------------------------------
-- select schemaname, tablename, policyname, cmd, roles
--   from pg_policies
--  where schemaname = 'public'
--  order by tablename, policyname;
--
-- select table_name, grantee, privilege_type
--   from information_schema.role_table_grants
--  where table_schema = 'public'
--    and table_name in ('alliance_meta','alliance_members','alliance_tech',
--                       'alliance_duel','alliance_honor','alliance_active',
--                       'options_code','visitors')
--    and grantee in ('anon','authenticated')
--  order by table_name, grantee, privilege_type;

-- ---------------------------------------------------------------------------
-- 1. RLS en todas las tablas: sin politica, `anon` no ve ninguna fila.
-- ---------------------------------------------------------------------------
alter table public.alliance_meta   enable row level security;
alter table public.alliance_members enable row level security;
alter table public.alliance_tech   enable row level security;
alter table public.alliance_duel   enable row level security;
alter table public.alliance_honor  enable row level security;
alter table public.alliance_active enable row level security;
alter table public.options_code    enable row level security;
alter table public.visitors        enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Privilegios minimos: `anon` y `authenticated` pierden todo acceso
--    directo a las tablas base.
--
--    En proyectos existentes, las tablas nuevas de `public` reciben TODOS los
--    privilegios para `anon` y `authenticated` (select, insert, update,
--    delete). Sin este revoke, la Data API permite escribir en el proyecto.
--
--    `service_role` queda intacto a proposito: los workflows de GitHub
--    Actions sincronizan con la Secret Key y necesitan escribir.
-- ---------------------------------------------------------------------------
revoke all on table public.alliance_meta   from anon, authenticated;
revoke all on table public.alliance_members from anon, authenticated;
revoke all on table public.alliance_tech   from anon, authenticated;
revoke all on table public.alliance_duel   from anon, authenticated;
revoke all on table public.alliance_honor  from anon, authenticated;
revoke all on table public.alliance_active from anon, authenticated;
revoke all on table public.options_code    from anon, authenticated;
revoke all on table public.visitors        from anon, authenticated;

-- Ninguna politica para `anon`: el acceso a las tablas base queda cerrado.

-- ---------------------------------------------------------------------------
-- 3. Permisos por defecto: las tablas nuevas no se exponen solas.
--
--    Revoca los privilegios automaticos de `public` para objetos futuros.
--    No afecta a los objetos existentes, que ya se corrigieron arriba.
-- ---------------------------------------------------------------------------
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;

-- Las funciones nuevas exigiran un GRANT explicito.
alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Indices de apoyo para las consultas de la funcion.
-- ---------------------------------------------------------------------------
create index if not exists alliance_members_alliance_active_idx
  on public.alliance_members (alliance_id, retired);

create index if not exists alliance_duel_week_idx
  on public.alliance_duel (week_code, player_id);

create index if not exists alliance_active_week_idx
  on public.alliance_active (week_code, player_id);

create index if not exists alliance_tech_player_created_idx
  on public.alliance_tech (player_id, created_at desc);

create index if not exists options_code_options_idx
  on public.options_code (options, code);

-- ---------------------------------------------------------------------------
-- 5. Rol de minimo privilegio para la funcion.
--
--    La funcion es `SECURITY DEFINER`: se ejecuta con los privilegios de su
--    propietario. Si el propietario fuera `postgres`, una futura modificacion
--    insegura tendria acceso a todo el proyecto. Por eso la funcion se crea
--    directamente con un rol dedicado como propietario:
--
--      - `nologin`        : nadie puede iniciar sesion con el.
--      - `noinherit`      : no hereda privilegios de otros roles.
--      - `nobypassrls`    : RLS le sigue aplicando (a diferencia de `postgres`).
--
--    El rol solo recibe `SELECT` sobre las columnas publicas de las tablas
--    que la funcion necesita, y las politicas RLS lo acotan a la Alianza UXM
--    y a la familia de roles `leaders`.
--
--    La funcion NO se crea como `postgres` y luego se le cambia el
--    propietario: ese `ALTER FUNCTION ... OWNER TO` falla con
--    `42501: must be able to SET ROLE "uxm_rpc_owner"`, porque PostgreSQL 16+
--    devuelve al creador el rol con `SET FALSE`. En su lugar se crea
--    directamente bajo el rol, con `SET ROLE`.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'uxm_rpc_owner') then
    create role uxm_rpc_owner nologin noinherit nobypassrls;
  end if;
end
$$;

grant usage on schema public to uxm_rpc_owner;

-- Permite a postgres asumir el rol durante el despliegue.
--
-- `set true` habilita el `SET ROLE` de la seccion 6.
-- `inherit true` es necesario para que postgres pueda modificar los
-- permisos por defecto del rol: `ALTER DEFAULT PRIVILEGES FOR ROLE x`
-- exige que la sesion tenga los privilegios de `x`, y una membresia con
-- `inherit false` no cumple esa comprobacion (error 42501
-- `permission denied to change default privileges`).
--
-- El rol sigue sin `login` ni `bypassrls`, y la membresia se retira al
-- final del despliegue.
grant uxm_rpc_owner to postgres with set true, inherit true;

-- La funcion de la Alianza se crea bajo este rol (seccion 6), asi que sus
-- permisos por defecto son los suyos: las funciones nuevas que cree exigiran
-- tambien un GRANT explicito para poder invocarse.
--
-- Requiere la membresia con `inherit true` de la linea anterior.
alter default privileges for role uxm_rpc_owner in schema public
  revoke execute on functions from anon, authenticated;

-- Necesario para crear o reemplazar la funcion en el esquema public.
grant create on schema public to uxm_rpc_owner;

-- Columnas publicas de cada tabla. Nada mas es legible por el rol.
grant select (player_id, name, rank_label, rank_code, power, kills, level,
              updated_at, leader, alliance_id, retired)
  on public.alliance_members to uxm_rpc_owner;

grant select (player_id, daily_tech, created_at, uuid)
  on public.alliance_tech to uxm_rpc_owner;

grant select (player_id, points, week_code, update, created_at, uuid)
  on public.alliance_duel to uxm_rpc_owner;

grant select (player_id, week_active, week_code, update, created_at, uuid)
  on public.alliance_active to uxm_rpc_owner;

grant select (code, options, description)
  on public.options_code to uxm_rpc_owner;

-- Politicas RLS del rol: se suma a las que ya tuviera la tabla.
drop policy if exists uxm_rpc_read_members on public.alliance_members;
create policy uxm_rpc_read_members on public.alliance_members
  for select to uxm_rpc_owner
  using (alliance_id = 50358851 and coalesce(retired, false) = false);

drop policy if exists uxm_rpc_read_tech on public.alliance_tech;
create policy uxm_rpc_read_tech on public.alliance_tech
  for select to uxm_rpc_owner
  using (player_id in (
    select m.player_id from public.alliance_members m
    where m.alliance_id = 50358851
  ));

drop policy if exists uxm_rpc_read_duel on public.alliance_duel;
create policy uxm_rpc_read_duel on public.alliance_duel
  for select to uxm_rpc_owner
  using (player_id in (
    select m.player_id from public.alliance_members m
    where m.alliance_id = 50358851
  ));

drop policy if exists uxm_rpc_read_active on public.alliance_active;
create policy uxm_rpc_read_active on public.alliance_active
  for select to uxm_rpc_owner
  using (player_id in (
    select m.player_id from public.alliance_members m
    where m.alliance_id = 50358851
  ));

drop policy if exists uxm_rpc_read_options on public.options_code;
create policy uxm_rpc_read_options on public.options_code
  for select to uxm_rpc_owner
  using (options = 'leaders');

-- ---------------------------------------------------------------------------
-- 6. Funcion publica de solo lectura.
--
--    Devuelve un unico JSON con los miembros ya vinculados y las semanas
--    utilizadas, para que el sitio no tenga que hacer joins ni conocer los
--    identificadores internos de las tablas.
--
--    Reglas de las semanas (formato YYSS, semana ISO calculada en UTC):
--      - `activityWeekCode`: la semana ISO actual. Define who es Centinela
--        Activo: `week_active > 0` en esa semana.
--      - `duelWeekCode`: la semana ISO ANTERIOR. Los puntos del Duelo se
--        leen de esa semana. Si un jugador no tiene registro de esa semana,
--        sus puntos son 0 aunque tenga semanas anteriores.
--
--    `SECURITY DEFINER` es intencionado: permite leer sin conceder SELECT
--    sobre las tablas base. Por eso el cuerpo debe quedarse asi:
--      - `search_path` vacio y relaciones siempre cualificadas.
--      - Sin SQL dinamico y sin parametros libres.
--      - Solo SELECT y solo columnas publicas.
--      - `statement_timeout` acota la consulta en el servidor: el timeout del
--        navegador cancela la espera, este cancela el trabajo en PostgreSQL.
--
--    Se crea bajo `SET ROLE uxm_rpc_owner` para que la funcion nazca ya con
--    ese propietario, sin necesidad de transferirlo despues.
-- ---------------------------------------------------------------------------
set role uxm_rpc_owner;

create or replace function public.get_uxm_alliance_page()
returns jsonb
language sql
stable
security definer
set search_path = ''
set statement_timeout = '5s'
as $$
with params as (
  select
    50358851::numeric as alliance_id,
    -- Lunes de la semana ISO actual (UTC) y de la anterior.
    (date_trunc('week', timezone('UTC', now())::date)::date - 7) as prev_week_monday,
    date_trunc('week', timezone('UTC', now())::date)::date as current_week_monday
),
week_codes as (
  select
    params.alliance_id,
    params.current_week_monday,
    params.prev_week_monday,
    -- YYSS: dos digitos del anio ISO mas el numero de semana.
    ((extract(isoyear from params.current_week_monday)::int % 100) * 100
      + extract(week from params.current_week_monday)::int) as activity_week_code,
    ((extract(isoyear from params.prev_week_monday)::int % 100) * 100
      + extract(week from params.prev_week_monday)::int) as duel_week_code
  from params
),
-- Miembros no retirados de la Alianza. El orden por poder descendente es el
-- que muestra la tabla: los activos se separan despues en el sitio.
--
-- `rank_code` viene codificado como 100 + rango (101 = R1 ... 105 = R5).
-- Se decodifica aqui para que el sitio reciba el rango 1..5, que necesita
-- para identificar al lider R5, excluirlo de Grandes Guerreros y ordenar.
--
-- `rank_label` es la etiqueta ya formateada que muestra el juego ("R1".."R5").
-- Es lo que se presenta en la columna Clase: el sitio no antepone la letra.
members as (
  select
    m.player_id,
    m.name,
    case
      when m.rank_code between 101 and 105 then m.rank_code - 100
      else null
    end as rank,
    m.rank_label,
    m.power,
    m.kills,
    m.level,
    m.updated_at,
    m.leader
  from public.alliance_members m
  cross join week_codes w
  where m.alliance_id = w.alliance_id
    and coalesce(m.retired, false) = false
),
-- Rol del jugador: descripcion de options_code para la familia de leaders.
-- `code` y `alliance_members.leader` no siempre comparten tipo: el primero
-- puede ser numerico y el segundo texto ("leader", "diplomatic"...). La
-- union se hace sobre el texto para que funcione en ambos casos.
roles as (
  select
    o.code::text as code,
    o.description
  from public.options_code o
  where o.options = 'leaders'
),
-- Ultimos 14 registros de tecnologia por jugador: el mas reciente es el
-- donado y la suma es el acumulado.
tech_ranked as (
  select
    t.player_id,
    t.daily_tech,
    row_number() over (
      partition by t.player_id
      order by t.created_at desc, t.uuid desc
    ) as rn
  from public.alliance_tech t
),
tech as (
  select
    tr.player_id,
    max(tr.daily_tech) filter (where tr.rn = 1) as donated,
    coalesce(sum(tr.daily_tech), 0) as accumulated
  from tech_ranked tr
  where tr.rn <= 14
  group by tr.player_id
),
-- Puntos del Duelo de la semana anterior. Un unico registro por jugador y
-- semana: si hubiera duplicados, gana el mas reciente. La semana objetivo
-- se exige de forma estricta: no hay respaldo a semanas anteriores.
duel_ranked as (
  select
    d.player_id,
    d.points,
    row_number() over (
      partition by d.player_id
      order by d.update desc, d.created_at desc, d.uuid desc
    ) as rn
  from public.alliance_duel d
  cross join week_codes w
  where d.week_code = w.duel_week_code
),
duel as (
  select
    dr.player_id,
    coalesce(dr.points, 0) as points
  from duel_ranked dr
  where dr.rn = 1
),
-- Actividad de la semana ISO actual. Sin registro, el jugador no es Centinela
-- Activo y su actividad se muestra vacia.
active_ranked as (
  select
    a.player_id,
    a.week_active,
    row_number() over (
      partition by a.player_id
      order by a.update desc, a.created_at desc, a.uuid desc
    ) as rn
  from public.alliance_active a
  cross join week_codes w
  where a.week_code = w.activity_week_code
),
active as (
  select
    ar.player_id,
    ar.week_active
  from active_ranked ar
  where ar.rn = 1
),
payload_members as (
  select
    jsonb_agg(
      jsonb_build_object(
        'id', m.player_id::text,
        'name', m.name,
        'rank', m.rank,
        'rankLabel', m.rank_label,
        'power', m.power,
        'kills', m.kills,
        'castle', m.level,
        'activity', a.week_active,
        'active', coalesce(a.week_active, 0) > 0,
        'duelPoints', coalesce(d.points, 0),
        'donated', t.donated,
        'accumulated', t.accumulated,
        'role', r.description,
        'leaderCode', m.leader::text
      )
      order by m.power desc nulls last, m.name asc
    ) as members
  from members m
  left join tech t on t.player_id = m.player_id
  left join duel d on d.player_id = m.player_id
  left join active a on a.player_id = m.player_id
  left join roles r on r.code = m.leader::text
),
meta as (
  select
    jsonb_build_object(
      'allianceId', (select alliance_id from week_codes)::text,
      'activityWeekCode', (select activity_week_code from week_codes),
      'duelWeekCode', (select duel_week_code from week_codes),
      'membersUpdatedAt', (
        select to_char(max(updated_at) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS') || '-02:00'
        from members
      ),
      'duelUpdatedAt', (
        select to_char(max(d.update) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS') || '-02:00'
        from public.alliance_duel d
        cross join week_codes w
        where d.week_code = w.duel_week_code
      )
    ) as meta
)
select meta.meta || jsonb_build_object('members', coalesce(payload_members.members, '[]'::jsonb))
from meta
cross join payload_members;
$$;

-- ---------------------------------------------------------------------------
-- 7. Permisos de ejecucion: solo `anon`, nunca `PUBLIC`.
--
--    Postgres concede EXECUTE a PUBLIC por defecto en toda funcion nueva.
--    Sin estos revoke, cualquier rol del proyecto podria invocarla.
--
--    Se aplican con el rol de la funcion como propietario actual.
-- ---------------------------------------------------------------------------
revoke all on function public.get_uxm_alliance_page() from public;
revoke all on function public.get_uxm_alliance_page() from anon, authenticated;
grant execute on function public.get_uxm_alliance_page() to anon;

-- ---------------------------------------------------------------------------
-- 8. Cierre del despliegue: se vuelve a `postgres` y se retiran los
--    permisos temporales.
--
--    La funcion conserva como propietario `uxm_rpc_owner`. Lo que se retira
--    es la membresia que permitia a `postgres` asumir ese rol y el permiso
--    para crear objetos en el esquema public.
--
--    La membresia temporal con `inherit true` es imprescindible para
--    `ALTER DEFAULT PRIVILEGES FOR ROLE uxm_rpc_owner` (seccion 5), pero
--    queda revocada al terminar: el rol vuelve a ser inalcanzable para
--    `postgres` y la unica via de lectura sigue siendo la RPC publica.
--
--    En una reaplicacion del script, el `grant` de la seccion 5 se hace
--    de nuevo antes del `SET ROLE`, de modo que el flujo sigue siendo
--    idempotente.
--
--    Si una ejecucion anterior quedara con el rol asumido, `reset role;`
--    devuelve la sesion a `postgres`.
-- ---------------------------------------------------------------------------
reset role;

revoke create on schema public from uxm_rpc_owner;
revoke uxm_rpc_owner from postgres;

-- ---------------------------------------------------------------------------
-- 9. Verificacion final (ejecutar a mano).
--
--    9.1 Con la Publishable Key, el acceso directo a las tablas debe fallar:
--      curl -s -o /dev/null -w '%{http_code}\n' \
--        "$SUPABASE_URL/rest/v1/alliance_members?select=name" \
--        -H "apikey: $PUBLISHABLE_KEY"
--      -> 401 o 403 (no 200).
--
--    9.2 La RPC debe devolver el JSON publico:
--      curl -s "$SUPABASE_URL/rest/v1/rpc/get_uxm_alliance_page" \
--        -X POST -H "apikey: $PUBLISHABLE_KEY" \
--        -H "Content-Type: application/json" -d '{}' | head -c 800
--      -> objeto con activityWeekCode, duelWeekCode, members[] y, en cada
--         miembro, `rank` (numero) y `rankLabel` (texto).
--
--    9.3 La escritura directa debe fallar:
--      curl -s -o /dev/null -w '%{http_code}\n' -X POST \
--        "$SUPABASE_URL/rest/v1/visitors" \
--        -H "apikey: $PUBLISHABLE_KEY" -H "Content-Type: application/json" \
--        -d '{"page_url":"x"}'
--      -> 401 o 403.
--
--    9.4 El propietario de la funcion debe ser el rol limitado:
--      select p.proname, r.rolname, r.rolbypassrls, r.rolcanlogin
--      from pg_proc p
--      join pg_namespace n on n.oid = p.pronamespace
--      join pg_roles r on r.oid = p.proowner
--      where p.proname = 'get_uxm_alliance_page';
--      -> rolname = uxm_rpc_owner, rolbypassrls = false, rolcanlogin = false.
--
--    9.5 La sesion debe haber vuelto a `postgres` y el rol no debe poder
--         crear objetos en el esquema public:
--      select current_user;
--      select has_schema_privilege('uxm_rpc_owner', 'public', 'CREATE');
--      -> current_user = postgres; la segunda consulta = false.
--
--    9.6 Revisar el Security Advisor del panel: sin hallazgos criticos.
-- ---------------------------------------------------------------------------
