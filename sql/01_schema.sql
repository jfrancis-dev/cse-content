-- CSE content database for Neon. Run once, as the database owner.
-- Content only. Learner progress belongs in a later, separate migration.
begin;

create table public.subtests (
  id text primary key, name text not null, sort int not null
);
create table public.topics (
  id text primary key,
  subtest_id text not null references public.subtests,
  name text not null, sort int not null,
  target_count int not null default 100,
  needs_human_review boolean not null default false
);
create table public.skills (
  id text primary key,
  topic_id text not null references public.topics,
  name text not null
);
create table public.stimuli (
  id text primary key,
  kind text not null check (kind in ('passage','table','chart','figure_series')),
  data jsonb not null
);
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  topic_id text not null references public.topics,
  skill_id text not null references public.skills,
  trap_type text,
  difficulty smallint not null check (difficulty between 1 and 5),
  language text not null check (language in ('en','fil')),
  stem text not null,
  stimulus_id text references public.stimuli,
  solution text not null,
  source jsonb,                       -- {title, url, locator}; required for General Information
  status text not null default 'draft'
    check (status in ('draft','checked','verified','archived')),
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.question_options (
  question_id uuid not null references public.questions on delete cascade,
  position smallint not null check (position between 1 and 4),
  body text not null,                 -- for figures, this is the text description
  visual jsonb,
  is_correct boolean not null,
  rationale text not null,
  primary key (question_id, position)
);
-- What a question looked like at each version, so old mistakes stay reviewable.
create table public.question_versions (
  question_id uuid not null references public.questions on delete cascade,
  version int not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  primary key (question_id, version)
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  topic_id text not null references public.topics,
  skill_id text references public.skills,
  title text not null, sort int not null default 0,
  status text not null default 'draft'
    check (status in ('draft','checked','verified','archived'))
);
create table public.lesson_steps (
  lesson_id uuid not null references public.lessons on delete cascade,
  position int not null,
  component text not null,            -- name of the app component that draws it
  settings jsonb not null,
  primary key (lesson_id, position)
);

create index on public.questions (topic_id, status);
create index on public.questions (skill_id);
create unique index one_correct_option on public.question_options (question_id) where is_correct;

-- A live question must have 4 options and 1 correct answer (checked at commit).
create function public.check_live_question() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status in ('checked','verified') and not exists (
    select 1 from public.question_options o where o.question_id = new.id
    having count(*) = 4 and count(*) filter (where o.is_correct) = 1)
  then raise exception 'Question % needs 4 options and 1 correct answer', new.slug;
  end if;
  return null;
end $$;
create constraint trigger live_question_is_complete
  after insert or update on public.questions
  deferrable initially deferred
  for each row execute function public.check_live_question();

-- Import one question. Safe to rerun:
--   unchanged content -> nothing changes, and your approval status is kept
--   changed content   -> version goes up, status comes from the file
create function public.import_question(q jsonb) returns text
language plpgsql set search_path = '' as $$
declare
  snap jsonb; old public.questions; old_snap jsonb; qid uuid; v int;
begin
  snap := (q - 'status') || jsonb_build_object('stimulus_data',
    (select s.data from public.stimuli s where s.id = q->>'stimulus'));
  select * into old from public.questions where slug = q->>'slug';
  if found then
    select v2.snapshot into old_snap from public.question_versions v2
      where v2.question_id = old.id and v2.version = old.version;
    if old_snap = snap then return 'unchanged'; end if;
  end if;
  v := coalesce(old.version, 0) + 1;

  insert into public.questions as t (slug, topic_id, skill_id, trap_type, difficulty,
      language, stem, stimulus_id, solution, source, status, version)
  values (q->>'slug', q->>'topic', q->>'skill', q->>'trap', (q->>'difficulty')::smallint,
      q->>'language', q->>'stem', q->>'stimulus', q->>'solution',
      nullif(q->'source','null'::jsonb), q->>'status', v)
  on conflict (slug) do update set topic_id=excluded.topic_id, skill_id=excluded.skill_id,
      trap_type=excluded.trap_type, difficulty=excluded.difficulty, language=excluded.language,
      stem=excluded.stem, stimulus_id=excluded.stimulus_id, solution=excluded.solution,
      source=excluded.source, status=excluded.status, version=excluded.version, updated_at=now()
  returning t.id into qid;

  delete from public.question_options where question_id = qid;
  insert into public.question_options (question_id, position, body, visual, is_correct, rationale)
  select qid, o.n, o.e->>'body', nullif(o.e->'visual','null'::jsonb),
         (o.e->>'correct')::boolean, o.e->>'rationale'
  from jsonb_array_elements(q->'options') with ordinality as o(e, n);

  insert into public.question_versions (question_id, version, snapshot) values (qid, v, snap);
  return case when v = 1 then 'added' else 'updated' end;
end $$;

create function public.import_lesson(l jsonb) returns void
language plpgsql set search_path = '' as $$
declare lid uuid;
begin
  -- An existing lesson keeps its status, so rerunning never undoes an approval.
  insert into public.lessons as t (slug, topic_id, skill_id, title, sort, status)
  values (l->>'slug', l->>'topic', l->>'skill', l->>'title', (l->>'sort')::int, l->>'status')
  on conflict (slug) do update set topic_id=excluded.topic_id, skill_id=excluded.skill_id,
      title=excluded.title, sort=excluded.sort
  returning t.id into lid;
  delete from public.lesson_steps where lesson_id = lid;
  insert into public.lesson_steps
  select lid, s.n, s.e->>'component', s.e->'settings'
  from jsonb_array_elements(l->'steps') with ordinality as s(e, n);
end $$;
revoke execute on function public.import_question(jsonb), public.import_lesson(jsonb)
  from public;

-- Security: the app reads through cse_reader, which sees live content and cannot write.
-- The database owner bypasses these rules, so an app connected as the owner must run
--   begin; set local role cse_reader; ...queries...; commit;
-- If you enable the Neon Data API, run: grant cse_reader to authenticated;
do $$
begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'cse_reader') then
    create role cse_reader nologin;
  end if;
end $$;
grant cse_reader to current_user with inherit false, set true;
grant usage on schema public to cse_reader;

alter table public.subtests enable row level security;
alter table public.topics enable row level security;
alter table public.skills enable row level security;
alter table public.stimuli enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_versions enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_steps enable row level security;

revoke all on public.subtests, public.topics, public.skills, public.stimuli, public.questions,
  public.question_options, public.question_versions, public.lessons, public.lesson_steps
  from public;
grant select on public.subtests, public.topics, public.skills, public.stimuli, public.questions,
  public.question_options, public.question_versions, public.lessons, public.lesson_steps
  to cse_reader;

create policy "read" on public.subtests for select to cse_reader using (true);
create policy "read" on public.topics for select to cse_reader using (true);
create policy "read" on public.skills for select to cse_reader using (true);
create policy "read" on public.stimuli for select to cse_reader using (true);
create policy "read history" on public.question_versions for select to cse_reader using (
  exists (select 1 from public.questions q where q.id = question_id));
create policy "read live" on public.questions for select to cse_reader using (
  status = 'verified' or (status = 'checked' and language = 'en' and not exists (
    select 1 from public.topics t where t.id = topic_id and t.needs_human_review)));
create policy "read live" on public.question_options for select to cse_reader using (
  exists (select 1 from public.questions q where q.id = question_id));
create policy "read live" on public.lessons for select to cse_reader using (status = 'verified');
create policy "read live" on public.lesson_steps for select to cse_reader using (
  exists (select 1 from public.lessons l where l.id = lesson_id));

-- How far each topic is from its target.
create view public.topic_counts with (security_invoker = true) as
select t.sort, t.name as topic,
  count(q.id) filter (where q.status = 'draft') as draft,
  count(q.id) filter (where q.status = 'checked') as checked,
  count(q.id) filter (where q.status = 'verified') as verified,
  t.target_count as target
from public.topics t left join public.questions q on q.topic_id = t.id
group by t.id;
revoke all on public.topic_counts from public;

commit;
