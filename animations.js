/* ==========================================================================
   Portfolio Motion Engine — Apple-Style Scroll Choreography (Stage 2.5)
   - Scrubbed Hero depth & parallax recede (ScrollTrigger scrub)
   - Apple-style scroll-illuminated narrative text (About section)
   - Scrubbed scale & perspective card entrances tied to scroll velocity
   - Subtle 3D tilt & specular spotlight on Identity Card
   - Smooth cross-fade language toggle (EN / ES)
   - 100% respectful of prefers-reduced-motion
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let heroAnimated = false;
  let dynamicTriggers = [];

  function clearDynamicTriggers() {
    dynamicTriggers.forEach((st) => {
      if (st && typeof st.kill === "function") st.kill();
    });
    dynamicTriggers = [];
  }

  function bindCardSpotlightsAndTilt() {
    if (prefersReducedMotion()) return;

    document.querySelectorAll(".interactive-card").forEach((card) => {
      if (card.dataset.spotlightBound === "true") return;
      card.dataset.spotlightBound = "true";

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mouse-x", `${(relX * 100).toFixed(1)}%`);
        card.style.setProperty("--mouse-y", `${(relY * 100).toFixed(1)}%`);

        // Subtle Apple-style 3D perspective tilt on the Hero Identity Card
        if (card.classList.contains("hero-identity-card") && typeof gsap !== "undefined") {
          const rotY = (relX - 0.5) * 7;
          const rotX = (0.5 - relY) * 7;
          gsap.to(card, {
            rotateX: rotX,
            rotateY: rotY,
            transformPerspective: 900,
            duration: 0.35,
            ease: "power2.out"
          });
        }
      });

      if (card.classList.contains("hero-identity-card")) {
        card.addEventListener("pointerleave", () => {
          if (typeof gsap !== "undefined") {
            gsap.to(card, {
              rotateX: 0,
              rotateY: 0,
              duration: 0.5,
              ease: "power3.out"
            });
          }
        });
      }
    });
  }

  function setupGlobalChrome() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress-bar");

    window.addEventListener(
      "scroll",
      () => {
        if (header) {
          header.classList.toggle("is-scrolled", window.scrollY > 24);
        }
        if (progressBar && prefersReducedMotion()) {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
          progressBar.style.transform = `scaleX(${ratio})`;
        }
      },
      { passive: true }
    );

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || prefersReducedMotion()) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Top scrubbed telemetry progress line
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25
        }
      });
    }

    // Active section highlight in navigation
    document.querySelectorAll("section[data-section]").forEach((sec) => {
      const id = sec.getAttribute("data-section");
      const navLink = document.querySelector(`.nav-link[data-nav-target="${id}"]`);
      if (!navLink) return;

      ScrollTrigger.create({
        trigger: sec,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) {
            document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("is-active"));
            navLink.classList.add("is-active");
          }
        }
      });
    });
  }

  function initHero() {
    if (heroAnimated) return;
    heroAnimated = true;

    if (typeof gsap === "undefined" || prefersReducedMotion()) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Apple-style silky entrance (power4.out deceleration)
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    tl.from(".hero-anim", {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      clearProps: "transform"
    }).from(
      ".hero-card-anim",
      {
        y: 34,
        scale: 0.94,
        opacity: 0,
        duration: 1.0,
        clearProps: "transform"
      },
      "-=0.65"
    );

    // Apple-style Scroll-Linked Hero Parallax & Depth Recede
    const heroSection = document.getElementById("top");
    if (heroSection) {
      gsap.to(".hero-copy", {
        y: -48,
        scale: 0.965,
        opacity: 0.22,
        ease: "none",
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.65
        }
      });

      gsap.to(".hero-identity-card", {
        y: -24,
        scale: 0.97,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.65
        }
      });

      const gridBg = document.getElementById("hero-grid-bg");
      if (gridBg) {
        gsap.to(gridBg, {
          y: 70,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }
    }

    // Monogram orbit continuous subtle rotation
    const orbit = document.getElementById("monogram-orbit");
    if (orbit) {
      gsap.to(orbit, {
        rotation: 360,
        transformOrigin: "120px 120px",
        duration: 45,
        repeat: -1,
        ease: "none"
      });
    }

    // Monogram ECG telemetry line trace
    const ecg = document.getElementById("monogram-ecg");
    if (ecg && typeof ecg.getTotalLength === "function") {
      const len = ecg.getTotalLength();
      gsap.set(ecg, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(ecg, {
        strokeDashoffset: 0,
        duration: 1.5,
        delay: 0.35,
        ease: "power2.inOut"
      });
    }

    // Ambient hero glow subtle drift
    const glow = document.getElementById("hero-ambient-glow");
    if (glow) {
      gsap.to(glow, {
        x: -28,
        y: 22,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }
  }

  /**
   * Apple-style Scroll-Illuminated Text:
   * Splits narrative paragraphs into sentences/clauses that illuminate smoothly
   * from muted slate to crisp white as the visitor scrolls through the section.
   */
  function setupAppleNarrativeHighlight(animateOnScroll) {
    const container = document.getElementById("about-paragraphs");
    if (!container) return;

    const paragraphs = container.querySelectorAll("p");
    paragraphs.forEach((p) => {
      if (p.dataset.phrasesSplit === "true") return;
      const raw = p.textContent || "";
      // Split by sentence boundaries while keeping punctuation intact
      const sentences = raw.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
      if (sentences && sentences.length > 1) {
        p.innerHTML = sentences
          .map((s) => `<span class="apple-phrase">${s}</span>`)
          .join("");
      } else {
        p.innerHTML = `<span class="apple-phrase">${raw}</span>`;
      }
      p.dataset.phrasesSplit = "true";
    });

    const phrases = gsap.utils.toArray("#about-paragraphs .apple-phrase");
    if (!phrases.length) return;

    if (!animateOnScroll || prefersReducedMotion()) {
      gsap.set(phrases, { opacity: 1 });
      return;
    }

    gsap.set(phrases, { opacity: 0.25 });
    const tween = gsap.to(phrases, {
      opacity: 1,
      stagger: 0.22,
      ease: "none",
      scrollTrigger: {
        trigger: "#about .about-grid",
        start: "top 78%",
        end: "bottom 58%",
        scrub: 0.55
      }
    });

    if (tween.scrollTrigger) {
      dynamicTriggers.push(tween.scrollTrigger);
    }
  }

  /**
   * Apple-style Scrubbed Scale & Depth Card Entrance:
   * Cards smoothly scale up from 0.94 and settle into place linked to scroll.
   */
  function setupScrubbedCards(selector, startPos, endPos) {
    const cards = gsap.utils.toArray(selector);
    cards.forEach((card) => {
      const tween = gsap.from(card, {
        y: 36,
        scale: 0.94,
        opacity: 0.25,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: card,
          start: startPos || "top 92%",
          end: endPos || "top 64%",
          scrub: 0.55
        }
      });
      if (tween.scrollTrigger) {
        dynamicTriggers.push(tween.scrollTrigger);
      }
    });
  }

  function revealGroupSmooth(selector, triggerEl, staggerAmount) {
    const items = gsap.utils.toArray(selector);
    if (!items.length || !triggerEl) return;

    const tween = gsap.from(items, {
      y: 28,
      scale: 0.96,
      opacity: 0,
      duration: 0.85,
      stagger: staggerAmount || 0.1,
      ease: "power4.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: triggerEl,
        start: "top 85%",
        once: true
      }
    });

    if (tween.scrollTrigger) {
      dynamicTriggers.push(tween.scrollTrigger);
    }
  }

  function refreshDynamicSections(animateSections) {
    bindCardSpotlightsAndTilt();

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || prefersReducedMotion()) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    clearDynamicTriggers();

    setupAppleNarrativeHighlight(animateSections);

    if (!animateSections) {
      gsap.set(
        ".reveal-header, .reveal-block, .pillar-card, .exp-card, .workflow-card, .skill-cluster-card, .edu-card, .lang-card, .setup-card, .reveal-contact",
        { opacity: 1, y: 0, scale: 1, clearProps: "transform" }
      );
      ScrollTrigger.refresh();
      return;
    }

    // Section headers glide in with Apple-like power4 deceleration
    gsap.utils.toArray(".reveal-header").forEach((header) => {
      const tween = gsap.from(header, {
        y: 24,
        opacity: 0,
        duration: 0.85,
        ease: "power4.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: header,
          start: "top 88%",
          once: true
        }
      });
      if (tween.scrollTrigger) dynamicTriggers.push(tween.scrollTrigger);
    });

    // Scrubbed depth cards for key narrative, experience & workflow showcases
    setupScrubbedCards("#about .pillar-card", "top 92%", "top 66%");
    setupScrubbedCards("#experience .exp-card", "top 94%", "top 62%");
    setupScrubbedCards("#workflows .workflow-card", "top 94%", "top 66%");

    // Silky staggered entrances for compact grids
    revealGroupSmooth("#skills .skill-cluster-card", "#skills-grid", 0.1);
    revealGroupSmooth("#education .edu-card, #languages .lang-card", "#education .two-col-sections", 0.12);
    revealGroupSmooth("#setup .setup-card", "#setup-grid", 0.08);
    setupScrubbedCards("#contact .reveal-contact", "top 94%", "top 70%");

    if (window.PortfolioDiagrams && typeof window.PortfolioDiagrams.animateDiagrams === "function") {
      window.PortfolioDiagrams.animateDiagrams();
    }

    ScrollTrigger.refresh();
  }

  function transitionLocale(renderCallback) {
    const main = document.getElementById("main-content");
    if (!main || typeof gsap === "undefined" || prefersReducedMotion()) {
      renderCallback();
      refreshDynamicSections(false);
      return;
    }

    gsap.to(main, {
      opacity: 0.3,
      scale: 0.992,
      duration: 0.18,
      ease: "power2.out",
      onComplete: () => {
        renderCallback();
        refreshDynamicSections(false);
        gsap.to(main, {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
          clearProps: "transform"
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", setupGlobalChrome);

  window.PortfolioAnimations = {
    initHero,
    refreshDynamicSections,
    transitionLocale
  };
})();
