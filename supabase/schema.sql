-- El Misterio del Amigo Secreto — esquema de base de datos
-- Ejecutar completo en el editor SQL de Supabase.

create extension if not exists pgcrypto;

-- ─────────────────────────────── Tablas ───────────────────────────────

create table if not exists event (
  id int primary key default 1 check (id = 1),
  draw_at timestamptz not null,
  clue_start_date date not null,
  status text not null default 'open' check (status in ('open', 'drawn'))
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  access_token text unique not null,
  full_name text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists wishes (
  participant_id uuid not null references participants(id) on delete cascade,
  position int not null check (position between 1 and 5),
  title text not null,
  link text,
  primary key (participant_id, position)
);

create table if not exists clues (
  participant_id uuid not null references participants(id) on delete cascade,
  position int not null check (position between 1 and 3),
  text text not null,
  primary key (participant_id, position)
);

create table if not exists assignments (
  giver_id uuid primary key references participants(id) on delete cascade,
  receiver_id uuid not null unique references participants(id) on delete cascade,
  check (giver_id <> receiver_id)
);

create table if not exists admin_audit (
  id bigserial primary key,
  action text not null,
  created_at timestamptz not null default now()
);

-- ────────────────────────────────── RLS ──────────────────────────────────
-- Activo en todas, sin políticas: ninguna clave pública (anon/authenticated)
-- puede leer ni escribir. Solo la service_role key del servidor, que ignora
-- RLS, y las funciones a continuación (llamadas siempre desde el servidor).

alter table event enable row level security;
alter table participants enable row level security;
alter table wishes enable row level security;
alter table clues enable row level security;
alter table assignments enable row level security;
alter table admin_audit enable row level security;

-- ──────────────────────────────── Funciones ────────────────────────────────

-- Realiza el sorteo: valida el estado del evento y de las inscripciones,
-- arma un único ciclo aleatorio (garantiza 1 a 1 y cero autoasignaciones)
-- y deja todo en una sola transacción.
create or replace function run_draw()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_completed_count int;
  v_incomplete_count int;
  v_ids uuid[];
  n int;
begin
  select status into v_status from event where id = 1 for update;
  if v_status is distinct from 'open' then
    raise exception 'El sorteo ya se realizó.';
  end if;

  select count(*) into v_incomplete_count from participants where not completed;
  if v_incomplete_count > 0 then
    raise exception 'Hay % inscripción(es) incompleta(s).', v_incomplete_count;
  end if;

  select count(*) into v_completed_count from participants where completed;
  if v_completed_count < 3 then
    raise exception 'Se necesitan al menos 3 participantes completos.';
  end if;

  select array_agg(id order by random()) into v_ids from participants where completed;
  n := array_length(v_ids, 1);

  delete from assignments where true;

  insert into assignments (giver_id, receiver_id)
  select v_ids[i], v_ids[(i % n) + 1]
  from generate_series(1, n) as i;

  update event set status = 'drawn' where id = 1;

  insert into admin_audit (action) values ('run_draw');
end;
$$;

-- Devuelve la misión de quien tiene ese access_token: los deseos de su
-- destinatario y sus pistas (abiertas o con fecha de apertura). Nunca
-- incluye el id, el nombre ni el token del destinatario.
create or replace function my_mission(p_token text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_giver_id uuid;
  v_receiver_id uuid;
  v_clue_start date;
  v_unlocked_through int;
  v_wishes json;
  v_clues json;
begin
  select id into v_giver_id from participants where access_token = p_token;
  if v_giver_id is null then
    raise exception 'Token no válido.';
  end if;

  select receiver_id into v_receiver_id from assignments where giver_id = v_giver_id;
  if v_receiver_id is null then
    return json_build_object('ready', false);
  end if;

  select clue_start_date into v_clue_start from event where id = 1;
  v_unlocked_through := (now() at time zone 'America/Bogota')::date - v_clue_start + 1;

  select coalesce(
    json_agg(json_build_object('position', position, 'title', title, 'link', link) order by position),
    '[]'::json
  )
  into v_wishes
  from wishes where participant_id = v_receiver_id;

  select coalesce(
    json_agg(
      case
        when position <= v_unlocked_through
          then json_build_object('position', position, 'open', true, 'text', text)
        else json_build_object('position', position, 'open', false, 'unlocksOn', v_clue_start + (position - 1))
      end
      order by position
    ),
    '[]'::json
  )
  into v_clues
  from clues where participant_id = v_receiver_id;

  return json_build_object('ready', true, 'wishes', v_wishes, 'clues', v_clues);
end;
$$;

-- Borra las asignaciones y vuelve el evento a 'open'. Solo para pruebas.
create or replace function reset_event()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from assignments where true;
  update event set status = 'open' where id = 1;
  insert into admin_audit (action) values ('reset_event');
end;
$$;

revoke execute on function public.run_draw(), public.my_mission(text), public.reset_event() from public, anon, authenticated;
grant execute on function public.run_draw(), public.my_mission(text), public.reset_event() to service_role;

-- ─────────────────────────────── Datos iniciales ───────────────────────────────

insert into event (id, draw_at, clue_start_date)
values (1, '2026-12-06 20:00-05', '2026-12-07')
on conflict (id) do nothing;
