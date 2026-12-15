// Réservation d'une séance en présentiel
// 1. le visiteur choisit une date, une heure et un lieu
// 2. un message lui explique que Hugo va valider (ou non) sa demande
// 3. il laisse son email ou son téléphone, puis la demande est envoyée

const HEURES = ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00",
  "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];
const LIEUX = ["Paris", "Orléans", "Tours", "Nantes", "Le Mans", "Chartres"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
  "septembre", "octobre", "novembre", "décembre"];

const fenetre = document.getElementById("resa");
const choix = { date: null, heure: null, lieu: null };
const aujourdhui = new Date(); aujourdhui.setHours(0, 0, 0, 0);
let moisAffiche = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);

const $ = (s) => fenetre.querySelector(s);
const dateTexte = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const dateISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function etape(n) {
  fenetre.querySelectorAll(".resa-etape").forEach((e) => e.hidden = e.dataset.etape !== String(n));
}

function ouvrir() {
  etape(1);
  fenetre.showModal();
}

// Calendrier du mois affiché
function dessinerCalendrier() {
  $(".cal-mois").textContent = MOIS[moisAffiche.getMonth()] + " " + moisAffiche.getFullYear();
  const grille = $(".cal-jours");
  grille.innerHTML = "";
  const decalage = (moisAffiche.getDay() + 6) % 7; // lundi en premier
  for (let i = 0; i < decalage; i++) grille.appendChild(document.createElement("span"));
  const nbJours = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth() + 1, 0).getDate();
  for (let j = 1; j <= nbJours; j++) {
    const d = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth(), j);
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = j;
    b.disabled = d <= aujourdhui; // à partir de demain
    if (choix.date && dateISO(d) === dateISO(choix.date)) b.classList.add("choisi");
    b.addEventListener("click", () => { choix.date = d; dessinerCalendrier(); verifier(); });
    grille.appendChild(b);
  }
  // pas de retour avant le mois en cours
  $(".cal-prec").disabled = moisAffiche <= new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);
}

function dessinerBoutons(conteneur, valeurs, cle) {
  conteneur.innerHTML = "";
  valeurs.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "puce" + (choix[cle] === v ? " choisi" : "");
    b.textContent = v.replace(":00", " h");
    b.addEventListener("click", () => { choix[cle] = v; dessinerBoutons(conteneur, valeurs, cle); verifier(); });
    conteneur.appendChild(b);
  });
}

function verifier() {
  $(".resa-suivant").disabled = !(choix.date && choix.heure && choix.lieu);
}

$(".cal-prec").addEventListener("click", () => { moisAffiche.setMonth(moisAffiche.getMonth() - 1); dessinerCalendrier(); });
$(".cal-suiv").addEventListener("click", () => { moisAffiche.setMonth(moisAffiche.getMonth() + 1); dessinerCalendrier(); });

// Étape 1 -> 2 : récapitulatif et message de validation
$(".resa-suivant").addEventListener("click", () => {
  const precision = $("#resa-precision").value.trim();
  $(".resa-recap").textContent =
    `${dateTexte(choix.date)} à ${choix.heure.replace(":00", " h")}, ${choix.lieu}${precision ? " (" + precision + ")" : ""}`;
  etape(2);
});
$(".resa-retour").addEventListener("click", () => etape(1));

// Email ou téléphone
fenetre.querySelectorAll("input[name=moyen]").forEach((r) => r.addEventListener("change", () => {
  const mail = $("input[name=moyen]:checked").value === "email";
  const champ = $("#resa-contact");
  champ.type = mail ? "email" : "tel";
  champ.placeholder = mail ? "ton@email.fr" : "06 12 34 56 78";
  champ.autocomplete = mail ? "email" : "tel";
  $("label[for=resa-contact]").textContent = mail ? "Ton email" : "Ton numéro de téléphone";
}));

// Envoi de la demande
$("#resa-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const demande = {
    date_seance: dateISO(choix.date),
    heure: choix.heure,
    lieu: choix.lieu,
    precision_lieu: $("#resa-precision").value.trim() || null,
    prenom: $("#resa-prenom").value.trim(),
    moyen_contact: $("input[name=moyen]:checked").value,
    contact: $("#resa-contact").value.trim(),
  };
  const bouton = $(".resa-envoyer");
  bouton.disabled = true;
  bouton.textContent = "Envoi…";
  try {
    if (SUPABASE_URL && SUPABASE_KEY) {
      const rep = await fetch(SUPABASE_URL + "/rest/v1/reservations", {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(demande),
      });
      if (!rep.ok) throw new Error(await rep.text());
      // Alerte par email pour Hugo (si l'alerte échoue, la demande reste enregistrée)
      if (EMAIL_ALERTE) {
        fetch("https://formsubmit.co/ajax/" + EMAIL_ALERTE, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "Nouvelle demande de séance : " + demande.prenom,
            _template: "table",
            Prénom: demande.prenom,
            Séance: $(".resa-recap").textContent,
            "Le prévenir par": demande.moyen_contact === "email" ? "email" : "téléphone",
            Contact: demande.contact,
          }),
        }).catch(() => {});
      }
    } else {
      // Pas encore de base de données : la demande part par email
      const texte = `Demande de séance en présentiel\n\nPrénom : ${demande.prenom}\nDate : ${$(".resa-recap").textContent}\n` +
        `Me répondre par ${demande.moyen_contact === "email" ? "email" : "téléphone"} : ${demande.contact}`;
      location.href = "mailto:hugoandre28@yahoo.com?subject=" + encodeURIComponent("Réservation d'une séance") +
        "&body=" + encodeURIComponent(texte);
    }
    $(".resa-confirme-contact").textContent = demande.contact;
    etape(3);
  } catch (err) {
    alert("La demande n'a pas pu être envoyée. Réessaie, ou écris-moi sur WhatsApp ou Instagram.");
  } finally {
    bouton.disabled = false;
    bouton.textContent = "Envoyer ma demande";
  }
});

// Ouverture et fermeture
document.querySelectorAll("[data-reserver]").forEach((b) => b.addEventListener("click", (e) => {
  e.preventDefault();
  ouvrir();
}));
fenetre.querySelectorAll("[data-fermer]").forEach((b) => b.addEventListener("click", () => fenetre.close()));
fenetre.addEventListener("click", (e) => { if (e.target === fenetre) fenetre.close(); });

dessinerCalendrier();
dessinerBoutons($(".resa-heures"), HEURES, "heure");
dessinerBoutons($(".resa-lieux"), LIEUX, "lieu");
verifier();
