-- Tableau des demandes de séance en présentiel.
-- À coller une seule fois dans Supabase : SQL Editor > New query > Run.
-- Les visiteurs du site peuvent seulement AJOUTER une demande.
-- Personne ne peut lire les demandes depuis le site : toi seul les vois dans Supabase (Table Editor).

create table public.reservations (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  date_seance date not null,
  heure text not null,
  lieu text not null,
  precision_lieu text,
  prenom text not null,
  moyen_contact text not null,
  contact text not null,
  statut text not null default 'à valider',

  constraint heure_valide check (heure ~ '^[0-2][0-9]:[0-5][0-9]$'),
  constraint moyen_valide check (moyen_contact in ('email', 'telephone')),
  constraint statut_valide check (statut in ('à valider', 'validée', 'refusée')),
  constraint tailles check (
    char_length(lieu) <= 60 and char_length(coalesce(precision_lieu, '')) <= 120
    and char_length(prenom) between 1 and 60 and char_length(contact) between 5 and 120
  )
);

alter table public.reservations enable row level security;

-- Le site (clé publishable = rôle anon) peut ajouter une demande "à valider", pour une date future
create policy "Le site peut ajouter une demande"
  on public.reservations for insert to anon
  with check (statut = 'à valider' and date_seance > current_date);

grant insert on public.reservations to anon;
