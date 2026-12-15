-- Email d'alerte à chaque nouvelle demande de séance.
-- C'est Supabase qui envoie l'email (via Resend), pas le site : ça marche même depuis ton PC,
-- et ta clé Resend reste secrète dans Supabase.
--
-- Avant de lancer : remplace COLLE_TA_CLE_RESEND_ICI par ta clé Resend (elle commence par re_).
-- Puis : SQL Editor > New query > colle tout > Run. Une seule fois.

create extension if not exists pg_net;

select vault.create_secret('COLLE_TA_CLE_RESEND_ICI', 'resend_api_key');

create or replace function public.alerte_reservation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cle text;
begin
  select decrypted_secret into cle from vault.decrypted_secrets where name = 'resend_api_key';
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || cle, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'Site Hugo coach <onboarding@resend.dev>',
      'to', jsonb_build_array('hugoandre28@yahoo.com'),
      'subject', 'Nouvelle demande de séance : ' || new.prenom,
      'text',
        'Prénom : ' || new.prenom || E'\n' ||
        'Date : ' || to_char(new.date_seance, 'DD/MM/YYYY') || ' à ' || new.heure || E'\n' ||
        'Lieu : ' || new.lieu || coalesce(' (' || new.precision_lieu || ')', '') || E'\n' ||
        'Le prévenir par ' || new.moyen_contact || ' : ' || new.contact || E'\n\n' ||
        'Valide ou refuse la demande dans Supabase : Table Editor, reservations.'
    )
  );
  return new;
end;
$$;

create trigger alerte_nouvelle_reservation
  after insert on public.reservations
  for each row execute function public.alerte_reservation();
