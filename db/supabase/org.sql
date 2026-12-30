-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.alliance_meta (
  alliance_id numeric NOT NULL,
  name text,
  as_of timestamp without time zone,
  imported_at text,
  tag text,
  server_id numeric,
  CONSTRAINT alliance_meta_pkey PRIMARY KEY (alliance_id)
);

CREATE TABLE public.alliance_members (
  alliance_id numeric DEFAULT '50358851'::numeric,
  name text,
  updated_at timestamp without time zone,
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  rank_label text,
  power numeric DEFAULT '0'::numeric,
  kills numeric DEFAULT '0'::numeric,
  level numeric DEFAULT '7'::numeric,
  joined timestamp without time zone DEFAULT now(),
  retired boolean DEFAULT false,
  rejoin_count numeric DEFAULT '0'::numeric,
  player_id numeric UNIQUE,
  ll_x numeric,
  ll_y numeric,
  rank_code numeric,
  url_avatar text,
  leader text,
  CONSTRAINT alliance_members_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_members_alliance_id_fkey FOREIGN KEY (alliance_id) REFERENCES public.alliance_meta(alliance_id),
  CONSTRAINT alliance_members_leader_fkey FOREIGN KEY (leader) REFERENCES public.options_code(code)
);

CREATE TABLE public.alliance_tech (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  player text,
  daily_tech numeric DEFAULT '0'::numeric,
  update timestamp without time zone DEFAULT now(),
  player_id numeric,
  year numeric,
  no_week numeric,
  week_code numeric,
  points numeric,
  CONSTRAINT alliance_tech_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_tech_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.alliance_members(player_id)
);

CREATE TABLE public.alliance_duel (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  player text,
  points numeric DEFAULT '0'::numeric,
  update timestamp without time zone DEFAULT now(),
  player_id numeric,
  week_code numeric DEFAULT '0'::numeric,
  CONSTRAINT alliance_duel_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_points_aduel_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.alliance_members(player_id)
);

CREATE TABLE public.alliance_honor (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  player_id numeric,
  daily_honor numeric,
  update timestamp without time zone DEFAULT now(),
  CONSTRAINT alliance_honor_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_honor_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.alliance_members(player_id)
);

CREATE TABLE public.alliance_active (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  player_id numeric,
  week_active numeric,
  week_code numeric,
  update timestamp without time zone DEFAULT now(),
  CONSTRAINT alliance_active_pkey PRIMARY KEY (uuid),
  CONSTRAINT alliance_active_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.alliance_members(player_id)
);

CREATE TABLE public.visitors (
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  page_url text,
  referrer text,
  language text,
  country text,
  browser text,
  device text,
  os text,
  path text,
  CONSTRAINT visitors_pkey PRIMARY KEY (uuid)
);

CREATE TABLE public.options_code (
  code text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  options text,
  description text,
  CONSTRAINT options_code_pkey PRIMARY KEY (code)
);
