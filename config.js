// Réglages du site : c'est le seul fichier à modifier pour Stripe.

// Lien de paiement Stripe (Payment Link) de l'abonnement à 50 € / semaine.
// Exemple : "https://buy.stripe.com/xxxxxxxx". Laisser vide tant qu'il n'existe pas :
// les boutons "Je me lance" mènent alors vers la section Contact.
// ATTENTION : lien de TEST (aucun vrai paiement). À remplacer par le lien réel avant d'encaisser.
const STRIPE_LINK = "https://buy.stripe.com/test_5kQ28rafBfP44s3gDz6EU00";

// Lien du portail client Stripe, pour que l'élève résilie seul son abonnement.
// Exemple : "https://billing.stripe.com/p/login/xxxxxxxx". Laisser vide sinon.
const STRIPE_PORTAL = "";

// Base de données Supabase qui reçoit les demandes de réservation.
// Laisser vide tant qu'elle n'existe pas : la demande part alors par email.
// La clé "publishable" est faite pour être publique : elle ne permet que d'ajouter une demande.
const SUPABASE_URL = "https://fxmjorvklslvudvvfubl.supabase.co";
const SUPABASE_KEY = "sb_publishable_Q7ovIGgcGnpWdBrbhhUifw_fAriFU6n";

// Adresse qui reçoit un email à chaque nouvelle demande de séance (service gratuit FormSubmit).
// Au premier envoi, FormSubmit envoie un email d'activation à cette adresse : il faut cliquer dessus.
const EMAIL_ALERTE = "hugoandre28@yahoo.com";
