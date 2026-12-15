// Boutons de paiement : vers Stripe si le lien existe, sinon vers le contact
document.querySelectorAll("[data-pay]").forEach((btn) => {
  if (STRIPE_LINK) btn.href = STRIPE_LINK;
});
document.querySelectorAll("[data-portal]").forEach((link) => {
  if (STRIPE_PORTAL) link.href = STRIPE_PORTAL;
  else link.closest("[data-portal-wrap]")?.remove();
});

// Apparition douce des blocs au défilement
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---------- Transition « le chemin » ----------
// Chaque page est une étape. En changeant de page, une ligne dorée trace
// le chemin à travers l'écran : elle part de la page quittée et continue
// sur la page d'arrivée, pour montrer qu'on avance sur le même parcours.

const ETAPES = {
  "index.html": { num: 1, nom: "Le coaching" },
  "videos.html": { num: 2, nom: "S'informer sur le coach" },
};
const pageDe = (url) => new URL(url, location.href).pathname.split("/").pop() || "index.html";
const ici = pageDe(location.href);
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Étape en cours dans le menu
document.querySelector(".nav-chemin")?.setAttribute("data-etape", ETAPES[ici]?.num || 0);

// Le voile qui porte le chemin
const voile = document.createElement("div");
voile.className = "chemin";
voile.innerHTML = `
  <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
    <path class="chemin-fond" pathLength="1" d="M-20,300 C200,300 260,120 500,200 S820,260 1020,90"/>
    <path class="chemin-trace" pathLength="1" d="M-20,300 C200,300 260,120 500,200 S820,260 1020,90"/>
  </svg>
  <div class="chemin-label"><span class="chemin-num"></span><span class="chemin-nom"></span></div>`;
document.body.appendChild(voile);

function remplirLabel(etape) {
  voile.querySelector(".chemin-num").textContent = "Étape " + String(etape.num).padStart(2, "0");
  voile.querySelector(".chemin-nom").textContent = etape.nom;
}

// Départ : on clique vers une autre étape
// (« Je me lance » est l'étape 03 : elle mène au tarif, sur l'accueil)
document.addEventListener("click", (e) => {
  const lien = e.target.closest("a[href]");
  if (!lien || calme || e.metaKey || e.ctrlKey || lien.target === "_blank") return;
  const cible = pageDe(lien.href);
  if (cible === ici || !ETAPES[cible] || !ETAPES[ici]) return;

  e.preventDefault();
  const etape = lien.hasAttribute("data-final") ? { num: 3, nom: "Je me lance" } : ETAPES[cible];
  const retour = etape.num < ETAPES[ici].num;
  remplirLabel(etape);
  voile.classList.toggle("retour", retour);
  voile.classList.add("depart");
  sessionStorage.setItem("chemin", JSON.stringify({ cible, retour, etape }));
  setTimeout(() => { location.href = lien.href; }, 750);
});

// Arrivée : le chemin continue sur la nouvelle page
const arrivee = JSON.parse(sessionStorage.getItem("chemin") || "null");
sessionStorage.removeItem("chemin");
if (arrivee && arrivee.cible === ici && !calme) {
  remplirLabel(arrivee.etape);
  voile.classList.toggle("retour", arrivee.retour);
  voile.classList.add("arrivee");
  setTimeout(() => voile.classList.remove("arrivee"), 1300);
}

// La ligne dorée du menu avance avec le visiteur :
// sur l'accueil elle se remplit vers l'étape 02 au fil du défilement,
// sur la page 02 elle est pleine et la suivante avance vers « Je me lance ».
const menu = document.querySelector(".nav-chemin");
function avancer() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 1;
  const num = ETAPES[ici]?.num || 0;
  menu?.style.setProperty("--l1", num === 1 ? p : num === 2 ? 1 : 0);
  menu?.style.setProperty("--l2", num === 2 ? p : 0);
  menu?.classList.toggle("au-bout", num === 2 && p > 0.97);
}
addEventListener("scroll", avancer, { passive: true });
addEventListener("resize", avancer);
avancer();

// Retour arrière du navigateur : on enlève le voile s'il est resté
addEventListener("pageshow", (e) => {
  if (e.persisted) voile.classList.remove("depart", "arrivee");
});

// Fin de l'arrivée : le contenu de la page redevient normal
setTimeout(() => document.documentElement.classList.remove("en-route"), arrivee && !calme ? 1700 : 0);

// ---------- Effets visuels ----------

// Titre de l'accueil : les lettres de HUGO montent une par une
const grand = document.querySelector(".title-big");
if (grand) {
  grand.innerHTML = [...grand.textContent.trim()]
    .map((c, i) => `<span class="lettre" style="--i:${i}">${c}</span>`).join("");
  document.documentElement.classList.add("hero-pret");
}

// Lumière dorée qui suit la souris sur les cartes
document.querySelectorAll(".card, .price-card").forEach((carte) => {
  carte.addEventListener("pointermove", (e) => {
    const r = carte.getBoundingClientRect();
    carte.style.setProperty("--x", e.clientX - r.left + "px");
    carte.style.setProperty("--y", e.clientY - r.top + "px");
  });
});

// Le mot géant derrière le titre glisse doucement au défilement
const fantome = document.querySelector(".hero-ghost");
if (fantome && !calme) {
  addEventListener("scroll", () => {
    fantome.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.35}px))`;
  }, { passive: true });
}
