-- ============================================================================
-- API publica de solo lectura para la subpagina Alianza (UXM)
-- Proyecto Supabase: tcieolcwgisuftkyzuji
--
-- Idempotente y seguro para reejecutar. Corrige el error:
--   42501: must be owner of function get_uxm_alliance_page
-- causado por ejecutar CREATE OR REPLACE bajo SET ROLE cuando la funcion
-- existente pertenece a otro rol (p. ej. postgres).
--
-- Ejecutar completo en el SQL Editor de Supabase como rol postgres.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. RLS en todas las tablas
-- ---------------------------------------------------------------------------
alter table public.alliance_meta    enable row level security;
alter table public.alliance_members enable row level security;
alter table public.alliance_tech    enable row level security;
alter table public.alliance_duel    enable row level security;
alter table public.alliance_honor   enable row level security;
alter table public.alliance_active  enable row level security;
alter table public.options_code     enable row level security;
alter table public.visitors         enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Revocar acceso directo de anon y authenticated a las tablas base
-- ---------------------------------------------------------------------------
revoke all on table public.alliance_meta    from anon, authenticated;
revoke all on table public.alliance_members from anon, authenticated;
revoke all on table public.alliance_tech    from anon, authenticated;
revoke all on table public.alliance_duel    from anon, authenticated;
revoke all on table public.alliance_honor   from anon, authenticated;
revoke all on table public.alliance_active  from anon, authenticated;
revoke all on table public.options_code     from anon, authenticated;
revoke all on table public.visitors         from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Permisos por defecto: objetos nuevos no se exponen solos
-- ---------------------------------------------------------------------------
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Indices de apoyo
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
-- 5. Rol de minimo privilegio uxm_rpc_owner (creacion idempotente)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'uxm_rpc_owner') then
    create role uxm_rpc_owner nologin noinherit nobypassrls;
  end if;
end
$$;

-- Permisos de esquema y membresia temporal para postgres
grant usage  on schema public to uxm_rpc_owner;
grant create on schema public to uxm_rpc_owner;
grant uxm_rpc_owner to postgres with set true, inherit true;

-- Default privileges del rol (requiere membresia con inherit true)
alter default privileges for role uxm_rpc_owner in schema public
  revoke execute on functions from anon, authenticated;

-- Columnas publicas legibles por uxm_rpc_owner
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

-- Politicas RLS del rol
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
-- 6. Asegurar que la funcion existente pertenece a uxm_rpc_owner
--    (corrige 42501: must be owner of function)
-- ---------------------------------------------------------------------------
do $$
declare
  v_owner text;
begin
  select r.rolname into v_owner
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  join pg_roles r on r.oid = p.proowner
  where n.nspname = 'public'
    and p.proname = 'get_uxm_alliance_page'
    and pg_get_function_identity_arguments(p.oid) = '';

  if v_owner is not null and v_owner <> 'uxm_rpc_owner' then
    execute 'alter function public.get_uxm_alliance_page() owner to uxm_rpc_owner';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 7. Crear/reemplazar la funcion bajo el rol uxm_rpc_owner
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
    (date_trunc('week', timezone('UTC', now())::date)::date - 7) as prev_week_monday,
    date_trunc('week', timezone('UTC', now())::date)::date as current_week_monday
),
week_codes as (
  select
    params.alliance_id,
    params.current_week_monday,
    params.prev_week_monday,
    ((extract(isoyear from params.current_week_monday)::int % 100) * 100
      + extract(week from params.current_week_monday)::int) as activity_week_code,
    ((extract(isoyear from params.prev_week_monday)::int % 100) * 100
      + extract(week from params.prev_week_monday)::int) as duel_week_code
  from params
),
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
roles as (
  select
    o.code::text as code,
    o.description
  from public.options_code o
  where o.options = 'leaders'
),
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
-- 8. Permisos de ejecucion: solo anon
-- ---------------------------------------------------------------------------
revoke all on function public.get_uxm_alliance_page() from public;
revoke all on function public.get_uxm_alliance_page() from anon, authenticated;
grant execute on function public.get_uxm_alliance_page() to anon;

-- ---------------------------------------------------------------------------
-- 9. Cierre: volver a postgres y retirar permisos temporales
-- ---------------------------------------------------------------------------
reset role;

revoke create on schema public from uxm_rpc_owner;
revoke uxm_rpc_owner from postgres;

-- ============================================================================
-- 10. Verificaciones manuales (ejecutar a mano si se desea)
-- ============================================================================
-- 10.1 Propietario de la funcion:
--   select p.proname, r.rolname, r.rolbypassrls, r.rolcanlogin
--   from pg_proc p
--   join pg_namespace n on n.oid = p.pronamespace
--   join pg_roles r on r.oid = p.proowner
--   where p.proname = 'get_uxm_alliance_page';
--   -> rolname = uxm_rpc_owner, rolbypassrls = false, rolcanlogin = false.
--
-- 10.2 Sesion actual y CREATE revocado:
--   select current_user;
--   select has_schema_privilege('uxm_rpc_owner', 'public', 'CREATE');
--   -> current_user = postgres; segunda consulta = false.
