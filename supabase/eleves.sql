-- Tableaux de suivi des élèves : liste, programmes, vidéos.
-- À coller une seule fois dans Supabase : SQL Editor > New query > Run.
-- Privés : aucun accès depuis le site. Toi seul les vois et les remplis dans Table Editor.

-- Liste des élèves
create table public.eleves (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  prenom text not null,
  nom text,
  email text,
  telephone text,
  formule text not null default 'distance' check (formule in ('distance', 'presentiel')),
  niveau text check (niveau in ('débutant', 'intermédiaire', 'confirmé')),
  objectif text,
  date_debut date default current_date,
  actif boolean not null default true,
  notes text
);

-- Programme de chaque semaine, pour chaque élève
create table public.programmes (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  eleve_id bigint not null references public.eleves (id) on delete cascade,
  semaine_du date not null,
  contenu text not null,
  unique (eleve_id, semaine_du)
);

-- Vidéos envoyées par les élèves, avec ton retour
create table public.videos (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  eleve_id bigint not null references public.eleves (id) on delete cascade,
  programme_id bigint references public.programmes (id) on delete set null,
  date_seance date not null default current_date,
  exercice text,
  lien_video text,
  retour_coach text,
  retour_envoye boolean not null default false
);

create index on public.programmes (eleve_id);
create index on public.videos (eleve_id);
create index on public.videos (programme_id);

-- Sécurité : activée, sans aucune règle d'accès public
alter table public.eleves enable row level security;
alter table public.programmes enable row level security;
alter table public.videos enable row level security;
