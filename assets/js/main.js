/* global SILODRA */
(function () {
  const content = window.SILODRA;
  if (!content) return;

  const qs = (sel, el = document) => el.querySelector(sel);
  const qsa = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  const safeText = (el, text) => {
    if (!el) return;
    el.textContent = text ?? "";
  };

  const buildWhatsAppUrl = () => {
    const cc = String(content.contact.whatsappCountryCode || "").replace(/[^\d]/g, "");
    const num = String(content.contact.whatsappNumber || "").replace(/[^\d]/g, "");
    const phone = `${cc}${num}`;
    const msg = encodeURIComponent(content.contact.whatsappPrefill || "");
    return `https://wa.me/${phone}?text=${msg}`;
  };

  const mailtoUrl = (subject, body) => {
    const to = content.contact.email;
    const s = encodeURIComponent(subject || "");
    const b = encodeURIComponent(body || "");
    return `mailto:${to}?subject=${s}&body=${b}`;
  };

  const initNav = () => {
    const toggle = qs(".nav-toggle");
    const nav = qs("#site-nav");
    if (!toggle || !nav) return;

    const close = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      nav.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      expanded ? close() : open();
    });

    qsa("a", nav).forEach((a) => a.addEventListener("click", close));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  };

  const initActiveLinks = () => {
    const links = qsa(".site-nav a.nav-link");
    const map = new Map();
    links.forEach((a) => {
      const id = a.getAttribute("href");
      if (id && id.startsWith("#")) map.set(id.slice(1), a);
    });

    const sections = Array.from(map.keys())
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const setActive = (id) => {
      links.forEach((a) => a.classList.remove("active"));
      const active = map.get(id);
      if (active) active.classList.add("active");
    };

    const io = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (top?.target?.id) setActive(top.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.2, 0.35] }
    );
    sections.forEach((s) => io.observe(s));
  };

  const initReveal = () => {
    const nodes = qsa(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    nodes.forEach((n) => io.observe(n));
  };

  const renderBadges = () => {
    const wrap = qs("#hero-badges");
    if (!wrap) return;
    wrap.innerHTML = "";
    (content.heroBadges || []).forEach((b) => {
      const span = document.createElement("span");
      span.className = "badge";
      span.textContent = b;
      wrap.appendChild(span);
    });
  };

  const renderAbout = () => {
    safeText(qs("#hero-location"), content.brand.location);
    safeText(qs("#hero-title"), content.brand.headline);
    safeText(qs("#about-founder"), content.about.founderBio);
    safeText(qs("#about-agency"), content.about.agencyBio);

    const ul = qs("#about-bullets");
    if (ul) {
      ul.innerHTML = "";
      (content.about.bullets || []).forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        ul.appendChild(li);
      });
    }

    const stats = qs("#about-stats");
    if (stats) {
      stats.innerHTML = "";
      (content.about.stats || []).forEach((s) => {
        const div = document.createElement("div");
        div.className = "stat";
        const strong = document.createElement("strong");
        strong.textContent = s.strong;
        const span = document.createElement("span");
        span.textContent = s.label;
        div.appendChild(strong);
        div.appendChild(span);
        stats.appendChild(div);
      });
    }
  };

  const renderMissionVision = () => {
    safeText(qs("#mission-text"), content.missionVision.mission);
    safeText(qs("#vision-text"), content.missionVision.vision);
  };

  const renderServices = () => {
    const grid = qs("#services-grid");
    if (!grid) return;
    grid.innerHTML = "";

    (content.services || []).forEach((s) => {
      const card = document.createElement("article");
      card.className = "card reveal";
      card.innerHTML = `
        <div class="card-top">
          <span class="chip">${escapeHtml(s.tag || "Service")}</span>
        </div>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.blurb)}</p>
        <div class="card-tags">
          ${(s.items || [])
            .slice(0, 6)
            .map((x) => `<span class="tag">${escapeHtml(x)}</span>`)
            .join("")}
        </div>
      `;
      grid.appendChild(card);
    });
  };

  const renderProcess = () => {
    const list = qs("#process-steps");
    if (!list) return;
    list.innerHTML = "";
    (content.process || []).forEach((p, i) => {
      const li = document.createElement("li");
      li.className = "step reveal";
      li.innerHTML = `
        <div class="num">${i + 1}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.blurb)}</p>
      `;
      list.appendChild(li);
    });
  };

  const renderWork = () => {
    const grid = qs("#work-grid");
    if (!grid) return;
    grid.innerHTML = "";

    (content.work || []).forEach((w, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "card reveal";
      card.setAttribute("data-work", String(idx));
      card.innerHTML = `
        <div class="card-top">
          <span class="chip">Case Study</span>
          <span class="chip">${escapeHtml(content.brand.location)}</span>
        </div>
        <h3>${escapeHtml(w.title)}</h3>
        <p>${escapeHtml(w.subtitle)}</p>
        <div class="card-tags">
          ${(w.tags || [])
            .slice(0, 6)
            .map((x) => `<span class="tag">${escapeHtml(x)}</span>`)
            .join("")}
        </div>
      `;
      card.style.textAlign = "left";
      card.style.cursor = "pointer";
      grid.appendChild(card);
    });
  };

  const initWorkModal = () => {
    const dialog = qs("#work-modal");
    if (!dialog) return;
    const closeBtn = qs(".modal-close", dialog);

    const open = (item) => {
      safeText(qs("#modal-title"), item.title);
      safeText(qs("#modal-subtitle"), item.subtitle);
      const tags = qs("#modal-tags");
      if (tags) {
        tags.innerHTML = "";
        (item.tags || []).forEach((t) => {
          const span = document.createElement("span");
          span.className = "tag";
          span.textContent = t;
          tags.appendChild(span);
        });
      }
      safeText(qs("#modal-body"), item.body);

      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "open");
      closeBtn?.focus();
    };

    const close = () => {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    };

    closeBtn?.addEventListener("click", close);
    dialog.addEventListener("click", (e) => {
      const rect = dialog.getBoundingClientRect();
      const inDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inDialog) close();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    const grid = qs("#work-grid");
    grid?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-work]");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-work"));
      const item = content.work?.[idx];
      if (item) open(item);
    });
  };

  const renderTestimonials = () => {
    const grid = qs("#testimonials-grid");
    if (!grid) return;
    grid.innerHTML = "";
    (content.testimonials || []).forEach((t) => {
      const card = document.createElement("article");
      card.className = "card reveal";
      card.innerHTML = `
        <div class="card-top">
          <span class="chip">${escapeHtml(t.role || "Client")}</span>
        </div>
        <h3>${escapeHtml(t.name || "Client")}</h3>
        <p>“${escapeHtml(t.quote || "")}”</p>
      `;
      grid.appendChild(card);
    });
  };

  const renderContact = () => {
    const wa = buildWhatsAppUrl();
    const mail = mailtoUrl("Inquiry — Silodra", "Hi Rahul,\n\nI’m interested in working with Silodra.\n\n—");

    const waEls = [qs("#cta-whatsapp"), qs("#contact-whatsapp")].filter(Boolean);
    waEls.forEach((a) => {
      a.href = wa;
      a.target = "_blank";
    });

    const emailEls = [qs("#cta-email"), qs("#contact-email")].filter(Boolean);
    emailEls.forEach((a) => {
      a.href = mail;
    });

    const row = qs("#social-row");
    if (row) {
      row.innerHTML = "";
      const insta = `https://instagram.com/${encodeURIComponent(content.contact.instagramHandle)}`;
      row.appendChild(makeSocial("Instagram", insta));
      row.appendChild(makeSocial("Email", `mailto:${content.contact.email}`));
      row.appendChild(makeSocial("WhatsApp", wa));
    }
  };

  const initContactForm = () => {
    const form = qs("#contact-form");
    const hint = qs("#form-hint");
    if (!form) return;

    const setHint = (msg) => {
      if (!hint) return;
      hint.textContent = msg;
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const message = String(fd.get("message") || "").trim();

      if (!name || !email || !message) {
        setHint("Please fill in name, email, and message.");
        return;
      }

      const subject = `New inquiry for Silodra — ${name}`;
      const body = `Hi Rahul,\n\n${message}\n\nFrom:\n${name}\n${email}\n`;
      const href = mailtoUrl(subject, body);
      window.location.href = href;
      setHint("Opening your email app…");
    });
  };

  const renderFooter = () => {
    safeText(qs("#footer-tagline"), content.brand.tagline);
    const year = new Date().getFullYear();
    safeText(qs("#footer-year"), `© ${year} ${content.brand.name}. All rights reserved.`);
  };

  const renderJsonLd = () => {
    const el = qs("#jsonld");
    if (!el) return;

    const wa = buildWhatsAppUrl();
    const insta = `https://instagram.com/${encodeURIComponent(content.contact.instagramHandle)}`;

    const json = {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "ProfessionalService"],
      name: content.brand.name,
      areaServed: "Mumbai, Maharashtra",
      url: window.location.href,
      email: content.contact.email,
      sameAs: [insta],
      founder: {
        "@type": "Person",
        name: content.brand.founderName,
      },
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: content.contact.email,
          url: wa,
        },
      ],
    };

    el.textContent = JSON.stringify(json, null, 2);
  };

  const makeSocial = (label, href) => {
    const a = document.createElement("a");
    a.className = "social";
    a.href = href;
    a.target = href.startsWith("http") ? "_blank" : "_self";
    a.rel = href.startsWith("http") ? "noopener" : "";
    a.textContent = label;
    return a;
  };

  function escapeHtml(s) {
    return String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  initNav();
  initActiveLinks();

  renderBadges();
  renderAbout();
  renderMissionVision();
  renderServices();
  renderProcess();
  renderWork();
  renderTestimonials();
  renderContact();
  initWorkModal();
  initContactForm();
  renderFooter();
  renderJsonLd();

  // Reveal after DOM populated
  initReveal();
})();

