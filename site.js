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

// Lien actif dans le menu
const page = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav nav a").forEach((a) => {
  if (a.getAttribute("href") === page) a.classList.add("active");
});
