document.addEventListener("DOMContentLoaded", () => {
  // Menu mobile
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Animations légères au scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Gestion du formulaire RSVP (compatible Formspree / site statique)
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("formStatus");
  const submitBtn = document.getElementById("rsvpSubmit");

  if (form && statusEl && submitBtn) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const actionUrl = form.getAttribute("action") || "";
      const isConfigured = actionUrl && !actionUrl.includes("VOTRE_ID_FORMSPREE");

      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi en cours…";
      statusEl.hidden = true;
      statusEl.className = "form-status";

      // Mode démo tant que l'URL Formspree n'est pas renseignée
      if (!isConfigured) {
        setTimeout(() => {
          statusEl.textContent =
            "Merci ! Votre réponse a bien été enregistrée (mode aperçu). Pour recevoir les réponses par e-mail, renseignez votre identifiant Formspree dans index.html.";
          statusEl.classList.add("form-status--success");
          statusEl.hidden = false;
          form.reset();
          submitBtn.disabled = false;
          submitBtn.textContent = "Envoyer ma réponse";
        }, 500);
        return;
      }

      try {
        const response = await fetch(actionUrl, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          statusEl.textContent =
            "Merci beaucoup ! Votre réponse est bien enregistrée. On a hâte de fêter ça ensemble au Château de Montceau !";
          statusEl.classList.add("form-status--success");
          form.reset();
        } else {
          throw new Error("Erreur serveur");
        }
      } catch (err) {
        statusEl.textContent =
          "Oups, l'envoi a échoué. Vérifiez votre connexion ou répondez directement par message à la famille.";
        statusEl.classList.add("form-status--error");
      } finally {
        statusEl.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Envoyer ma réponse";
      }
    });
  }
});
