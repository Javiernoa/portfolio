/* ==========================================================================
   Portfolio Application Controller (Stage 3)
   - Reads content.json as single source of truth
   - English default with instant Spanish toggle (EN / ES)
   - Integrates with PortfolioAnimations (GSAP + ScrollTrigger)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "ff_portfolio_lang";
  let siteData = null;
  let currentLang = "en";

  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function applyStaticTranslations(locale) {
    document.documentElement.lang = locale.langCode || currentLang;
    document.title = locale.htmlTitle;

    const metaDesc = document.getElementById("meta-description");
    if (metaDesc && locale.metaDescription) {
      metaDesc.setAttribute("content", locale.metaDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNestedValue(locale, key);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    const langToggleBtn = document.getElementById("lang-toggle");
    const langToggleText = document.getElementById("lang-toggle-text");
    if (langToggleBtn && locale.nav) {
      langToggleBtn.setAttribute("aria-label", locale.nav.langToggleLabel);
    }
    if (langToggleText && locale.nav) {
      langToggleText.textContent = locale.nav.langToggleText;
    }
  }

  function renderHeroFacts(locale) {
    const container = document.getElementById("hero-quick-facts");
    if (!container || !locale.hero || !Array.isArray(locale.hero.quickFacts)) return;

    container.innerHTML = locale.hero.quickFacts
      .map(
        (fact) => `
        <div class="quick-fact-item">
          <dt>${escapeHtml(fact.label)}</dt>
          <dd>${escapeHtml(fact.value)}</dd>
        </div>
      `
      )
      .join("");
  }

  function renderAbout(locale) {
    const paraContainer = document.getElementById("about-paragraphs");
    const pillarsContainer = document.getElementById("about-pillars");
    if (!locale.about) return;

    if (paraContainer && Array.isArray(locale.about.paragraphs)) {
      paraContainer.innerHTML = locale.about.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }

    if (pillarsContainer && Array.isArray(locale.about.pillars)) {
      pillarsContainer.innerHTML = locale.about.pillars
        .map(
          (pillar) => `
          <article class="pillar-card interactive-card">
            <h3>${escapeHtml(pillar.title)}</h3>
            <p>${escapeHtml(pillar.description)}</p>
          </article>
        `
        )
        .join("");
    }
  }

  function renderExperience(locale) {
    const list = document.getElementById("experience-list");
    if (!list || !locale.experience || !Array.isArray(locale.experience.items)) return;

    list.innerHTML = locale.experience.items
      .map(
        (job) => `
        <article class="exp-card interactive-card">
          <div class="exp-top">
            <div>
              <h3 class="exp-role">${escapeHtml(job.role)}</h3>
              <p class="exp-org">${escapeHtml(job.organization)} · ${escapeHtml(job.mode)}</p>
            </div>
            <div class="exp-meta">
              <span class="tag-badge">${escapeHtml(job.badge)}</span>
              <span class="period-badge">${escapeHtml(job.period)}</span>
            </div>
          </div>
          <ul class="exp-bullets">
            ${job.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>
      `
      )
      .join("");
  }

  function renderWorkflows(locale) {
    if (window.PortfolioDiagrams && typeof window.PortfolioDiagrams.renderAll === "function") {
      window.PortfolioDiagrams.renderAll(locale);
    }
  }

  function renderSkills(locale) {
    const grid = document.getElementById("skills-grid");
    if (!grid || !locale.skills || !Array.isArray(locale.skills.clusters)) return;

    grid.innerHTML = locale.skills.clusters
      .map(
        (cluster) => `
        <article class="skill-cluster-card interactive-card">
          <h3>${escapeHtml(cluster.name)}</h3>
          <ul class="skill-chips">
            ${cluster.items.map((skill) => `<li class="skill-chip">${escapeHtml(skill)}</li>`).join("")}
          </ul>
        </article>
      `
      )
      .join("");
  }

  function renderEducationAndLanguages(locale) {
    const eduList = document.getElementById("education-list");
    if (eduList && locale.education && Array.isArray(locale.education.items)) {
      eduList.innerHTML = locale.education.items
        .map(
          (edu) => `
          <article class="edu-card interactive-card">
            <div class="lang-header">
              <h3>${escapeHtml(edu.degree)}</h3>
              <span class="tag-badge">${escapeHtml(edu.honors)}</span>
            </div>
            <p class="edu-institution">${escapeHtml(edu.institution)} · ${escapeHtml(edu.year)}</p>
            <p>${escapeHtml(edu.details)}</p>
          </article>
        `
        )
        .join("");
    }

    const langList = document.getElementById("languages-list");
    if (langList && locale.languages && Array.isArray(locale.languages.items)) {
      langList.innerHTML = locale.languages.items
        .map(
          (lang) => `
          <article class="lang-card interactive-card">
            <div class="lang-header">
              <h3>${escapeHtml(lang.language)} — ${escapeHtml(lang.level)}</h3>
              <span class="period-badge">${escapeHtml(lang.badge)}</span>
            </div>
            <p>${escapeHtml(lang.description)}</p>
          </article>
        `
        )
        .join("");
    }
  }

  function renderSetup(locale) {
    const grid = document.getElementById("setup-grid");
    if (!grid || !locale.setup || !Array.isArray(locale.setup.specs)) return;

    grid.innerHTML = locale.setup.specs
      .map(
        (spec) => `
        <article class="setup-card interactive-card">
          <p class="setup-category">${escapeHtml(spec.category)}</p>
          <h3 class="setup-value">${escapeHtml(spec.value)}</h3>
          <p class="setup-detail">${escapeHtml(spec.detail)}</p>
        </article>
      `
      )
      .join("");
  }

  function applyMetaAssets(meta) {
    if (!meta) return;

    if (meta.cvPdfPath) {
      ["hero-cv-download", "contact-cv-download"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.setAttribute("href", meta.cvPdfPath);
      });
    }

    const photoImg = document.getElementById("profile-photo-img");
    const monogramSvg = document.getElementById("monogram-svg");
    if (meta.profilePhoto && meta.profilePhoto.trim() !== "" && photoImg && monogramSvg) {
      photoImg.src = meta.profilePhoto;
      photoImg.hidden = false;
      monogramSvg.style.display = "none";
    }

    if (meta.contact && meta.contact.email) {
      const emailLink = document.getElementById("contact-email-link");
      const mailtoBtn = document.getElementById("mailto-btn");
      if (emailLink) {
        emailLink.textContent = meta.contact.email;
        emailLink.setAttribute("href", `mailto:${meta.contact.email}`);
      }
      if (mailtoBtn) {
        mailtoBtn.setAttribute("href", `mailto:${meta.contact.email}`);
      }
    }
  }

  function renderAll() {
    if (!siteData) return;
    const locale = siteData[currentLang] || siteData.en;
    applyMetaAssets(siteData.meta);
    applyStaticTranslations(locale);
    renderHeroFacts(locale);
    renderAbout(locale);
    renderExperience(locale);
    renderWorkflows(locale);
    renderSkills(locale);
    renderEducationAndLanguages(locale);
    renderSetup(locale);
  }

  function escapeHtml(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function setupInteractions() {
    const langToggle = document.getElementById("lang-toggle");
    if (langToggle) {
      langToggle.addEventListener("click", () => {
        currentLang = currentLang === "en" ? "es" : "en";
        try {
          localStorage.setItem(STORAGE_KEY, currentLang);
        } catch (e) {
          // Ignore storage restrictions
        }

        if (window.PortfolioAnimations && typeof window.PortfolioAnimations.transitionLocale === "function") {
          window.PortfolioAnimations.transitionLocale(renderAll);
        } else {
          renderAll();
        }
      });
    }

    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });

      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          primaryNav.classList.remove("is-open");
          navToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    const copyBtn = document.getElementById("copy-email-btn");
    const copyStatus = document.getElementById("copy-status");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email =
          (siteData && siteData.meta && siteData.meta.contact && siteData.meta.contact.email) ||
          "Javiernoa@icloud.com";
        const feedback =
          (siteData &&
            siteData[currentLang] &&
            siteData[currentLang].contact &&
            siteData[currentLang].contact.copiedFeedback) ||
          "Email copied to clipboard";

        try {
          await navigator.clipboard.writeText(email);
          if (copyStatus) copyStatus.textContent = `${feedback}: ${email}`;
        } catch (err) {
          if (copyStatus) copyStatus.textContent = email;
        }
      });
    }
  }

  async function init() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "es") {
        currentLang = saved;
      }
    } catch (e) {
      // Default to English
    }

    setupInteractions();

    try {
      const response = await fetch("./content.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      siteData = await response.json();
      renderAll();

      if (window.PortfolioAnimations) {
        window.PortfolioAnimations.initHero();
        window.PortfolioAnimations.refreshDynamicSections(true);
      }
    } catch (error) {
      const banner = document.getElementById("local-mode-banner");
      if (banner) banner.hidden = false;
      if (window.PortfolioAnimations) {
        window.PortfolioAnimations.initHero();
      }
      console.warn("Could not fetch content.json (likely opened via file://).", error);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
