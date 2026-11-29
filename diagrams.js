/* ==========================================================================
   Interactive SVG Workflow & Architecture Diagrams (Stage 3)
- Renders 6 bilingual (EN / ES) interactive SVG diagrams from content.json
- Supports click, pointer hover & keyboard (Enter/Space) node inspection
- Animates SVG paths & nodes on scroll via GSAP + ScrollTrigger
- 100% respectful of prefers-reduced-motion
   ========================================================================== */

(function () {
  "use strict";

  const activeNodeState = {};
  let diagramTriggers = [];

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function escapeSvg(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function wrapLines(text, maxChars) {
    if (!text) return [];
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach((word) => {
      if ((current + " " + word).trim().length <= maxChars) {
        current = (current + " " + word).trim();
      } else {
        if (current) lines.push(current);
        current = word;
      }
    });
    if (current) lines.push(current);
    return lines.slice(0, 3);
  }

  function renderMultilineText(lines, x, startY, lineHeight, className) {
    return lines
      .map(
        (line, idx) =>
          `<text x="${x}" y="${startY + idx * lineHeight}" text-anchor="middle" class="${className}">${escapeSvg(
            line
          )}</text>`
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
1. Career Progression Timeline SVG (Horizontal Milestone Track)
     -------------------------------------------------------------------------- */
  function buildCareerTimelineSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const coords = [
      { x: 155, y: 112 },
      { x: 450, y: 112 },
      { x: 745, y: 112 }
    ];

    const nodesMarkup = nodes
      .map((node, i) => {
        const pos = coords[i] || { x: 155 + i * 295, y: 112 };
        const isSelected = i === selectedIndex;
        const titleLines = wrapLines(node.title, 22);
        const titleStartY = titleLines.length === 1 ? 180 : 173;
        const subY = titleStartY + (titleLines.length - 1) * 18 + 24;

        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.period + " - " + node.title)}">
            <rect x="${pos.x - 118}" y="22" width="236" height="32" rx="16" class="svg-pill-box" />
            <text x="${pos.x}" y="42" text-anchor="middle" class="svg-mono-accent">${escapeSvg(node.period)}</text>

            <circle cx="${pos.x}" cy="${pos.y}" r="22" class="svg-node-halo" />
            <circle cx="${pos.x}" cy="${pos.y}" r="13" class="svg-node-core" />
            <text x="${pos.x}" y="${pos.y + 4}" text-anchor="middle" class="svg-node-num">0${i + 1}</text>

            <rect x="${pos.x - 134}" y="148" width="268" height="96" rx="12" class="svg-card-box" />
            ${renderMultilineText(titleLines, pos.x, titleStartY, 18, "svg-node-title")}
            <text x="${pos.x}" y="${subY}" text-anchor="middle" class="svg-node-sub">${escapeSvg(node.subtitle)}</text>
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 900 264" role="img" aria-label="${escapeSvg(card.title)}">
        <defs>
          <linearGradient id="career-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#38BDF8" />
            <stop offset="50%" stop-color="#2DD4BF" />
            <stop offset="100%" stop-color="#5EEAD4" />
          </linearGradient>
        </defs>
        <line x1="155" y1="112" x2="745" y2="112" class="svg-track-bg" />
        <line x1="155" y1="112" x2="745" y2="112" stroke="url(#career-grad)" class="svg-track-anim" />
        ${nodesMarkup}
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
2. End-to-End Remote Medical Record & EHR Workflow SVG (2x3 Serpentine)
     -------------------------------------------------------------------------- */
  function buildRecordsWorkflowSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const positions = [
      { x: 138, y: 74 },
      { x: 420, y: 74 },
      { x: 702, y: 74 },
      { x: 702, y: 212 },
      { x: 420, y: 212 },
      { x: 138, y: 212 }
    ];

    const nodesMarkup = nodes
      .map((node, i) => {
        const pos = positions[i] || { x: 138, y: 74 };
        const isSelected = i === selectedIndex;
        const lines = wrapLines(node.title, 20);
        const titleStartY =
          lines.length === 3 ? pos.y + 4 : lines.length === 2 ? pos.y + 11 : pos.y + 19;

        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.step + " " + node.title)}">
            <rect x="${pos.x - 118}" y="${pos.y - 52}" width="236" height="104" rx="12" class="svg-card-box" />
            <circle cx="${pos.x - 90}" cy="${pos.y - 26}" r="12" class="svg-node-core" />
            <text x="${pos.x - 90}" y="${pos.y - 22}" text-anchor="middle" class="svg-node-num">${i + 1}</text>
            <text x="${pos.x + 15}" y="${pos.y - 22}" text-anchor="middle" class="svg-mono-accent">${escapeSvg(
              node.tag
            )}</text>
            ${renderMultilineText(lines, pos.x, titleStartY, 17, "svg-node-title")}
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 840 286" role="img" aria-label="${escapeSvg(card.title)}">
        <path d="M 138 74 L 702 74 Q 768 74 768 143 Q 768 212 702 212 L 138 212"
              fill="none" class="svg-track-bg" />
        <path d="M 138 74 L 702 74 Q 768 74 768 143 Q 768 212 702 212 L 138 212"
              fill="none" stroke="#2DD4BF" class="svg-track-anim" />
        ${nodesMarkup}
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
3. Bilingual Healthcare Content Review (EN <-> ES 4-Gate Architecture)
     -------------------------------------------------------------------------- */
  function buildContentReviewSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const gateCoords = [
      { x: 270, y: 64 },
      { x: 562, y: 64 },
      { x: 270, y: 204 },
      { x: 562, y: 204 }
    ];

    const connectors = gateCoords
      .map(
        (pt) => `
        <path d="M 118 134 C 175 134, 185 ${pt.y}, ${pt.x - 116} ${pt.y}" fill="none" class="svg-track-bg" />
        <path d="M 118 134 C 175 134, 185 ${pt.y}, ${pt.x - 116} ${pt.y}" fill="none" stroke="#38BDF8" class="svg-track-anim" />
        <path d="M ${pt.x + 116} ${pt.y} C 647 ${pt.y}, 657 134, 714 134" fill="none" class="svg-track-bg" />
        <path d="M ${pt.x + 116} ${pt.y} C 647 ${pt.y}, 657 134, 714 134" fill="none" stroke="#2DD4BF" class="svg-track-anim" />
      `
      )
      .join("");

    const nodesMarkup = nodes
      .map((node, i) => {
        const pt = gateCoords[i] || { x: 270, y: 64 };
        const isSelected = i === selectedIndex;
        const lines = wrapLines(node.title, 20);
        const titleStartY =
          lines.length === 3 ? pt.y + 2 : lines.length === 2 ? pt.y + 9 : pt.y + 17;

        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.tag + ": " + node.title)}">
            <rect x="${pt.x - 116}" y="${pt.y - 49}" width="232" height="98" rx="12" class="svg-card-box" />
            <text x="${pt.x}" y="${pt.y - 23}" text-anchor="middle" class="svg-mono-accent">${escapeSvg(node.tag)}</text>
            ${renderMultilineText(lines, pt.x, titleStartY, 17, "svg-node-title")}
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 832 268" role="img" aria-label="${escapeSvg(card.title)}">
        ${connectors}
        <!-- Left Hub: EN / ES Source -->
        <rect x="16" y="90" width="102" height="88" rx="14" class="svg-hub-box" />
        <text x="67" y="128" text-anchor="middle" class="svg-hub-title">EN ↔ ES</text>
        <text x="67" y="150" text-anchor="middle" class="svg-node-sub">DRAFT</text>

        <!-- Right Hub: Verified Output -->
        <rect x="714" y="90" width="102" height="88" rx="14" class="svg-hub-box" />
        <text x="765" y="128" text-anchor="middle" class="svg-hub-title">CLINICAL</text>
        <text x="765" y="150" text-anchor="middle" class="svg-mono-accent">VERIFIED</text>

        ${nodesMarkup}
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
4. Emergency Response & Crisis De-Escalation Flow SVG
     -------------------------------------------------------------------------- */
  function buildEmergencyFlowSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const coords = [
      { x: 114, y: 126 },
      { x: 321, y: 126 },
      { x: 529, y: 126 },
      { x: 736, y: 126 }
    ];

    const nodesMarkup = nodes
      .map((node, i) => {
        const pt = coords[i] || { x: 114 + i * 207, y: 126 };
        const isSelected = i === selectedIndex;
        const lines = wrapLines(node.title, 16);
        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.tag + " - " + node.title)}">
            <circle cx="${pt.x}" cy="58" r="20" class="svg-node-halo" />
            <circle cx="${pt.x}" cy="58" r="13" class="svg-node-core" />
            <text x="${pt.x}" y="62" text-anchor="middle" class="svg-node-num">0${i + 1}</text>

            <rect x="${pt.x - 93}" y="94" width="186" height="110" rx="12" class="svg-card-box" />
            <text x="${pt.x}" y="118" text-anchor="middle" class="svg-mono-accent">${escapeSvg(node.tag)}</text>
            ${renderMultilineText(lines, pt.x, 142, 18, "svg-node-title")}
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 860 228" role="img" aria-label="${escapeSvg(card.title)}">
        <polyline
          points="56,58 180,58 195,36 210,80 225,44 239,58 388,58 403,36 418,80 433,44 447,58 596,58 611,36 626,80 641,44 655,58 804,58"
          fill="none"
          class="svg-track-bg"
        />
        <polyline
          points="56,58 180,58 195,36 210,80 225,44 239,58 388,58 403,36 418,80 433,44 447,58 596,58 611,36 626,80 641,44 655,58 804,58"
          fill="none"
          stroke="#2DD4BF"
          class="svg-track-anim"
        />
        ${nodesMarkup}
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
5. Interactive Competency & Toolstack Cluster Map SVG
     -------------------------------------------------------------------------- */
  function buildSkillsMapSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const hubs = [
      { x: 174, y: 64 },
      { x: 658, y: 64 },
      { x: 174, y: 200 },
      { x: 658, y: 200 }
    ];

    const linesMarkup = hubs
      .map(
        (h) => `
        <line x1="416" y1="132" x2="${h.x}" y2="${h.y}" class="svg-track-bg" />
        <line x1="416" y1="132" x2="${h.x}" y2="${h.y}" stroke="#2DD4BF" class="svg-track-anim" />
      `
      )
      .join("");

    const nodesMarkup = nodes
      .map((node, i) => {
        const h = hubs[i] || { x: 174, y: 64 };
        const isSelected = i === selectedIndex;
        const lines = wrapLines(node.title, 22);
        const titleStartY =
          lines.length === 3 ? h.y + 2 : lines.length === 2 ? h.y + 8 : h.y + 16;

        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.title)}">
            <rect x="${h.x - 140}" y="${h.y - 44}" width="280" height="88" rx="12" class="svg-card-box" />
            <text x="${h.x}" y="${h.y - 18}" text-anchor="middle" class="svg-mono-accent">${escapeSvg(node.tag)}</text>
            ${renderMultilineText(lines, h.x, titleStartY, 17, "svg-node-title")}
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 832 264" role="img" aria-label="${escapeSvg(card.title)}">
        ${linesMarkup}
        <circle cx="416" cy="132" r="56" class="svg-hub-box" />
        <circle cx="416" cy="132" r="46" fill="none" stroke="#2DD4BF" stroke-dasharray="4 4" stroke-width="1.2" />
        <text x="416" y="128" text-anchor="middle" class="svg-hub-title">FF OPS</text>
        <text x="416" y="146" text-anchor="middle" class="svg-mono-accent">EN · ES</text>
        ${nodesMarkup}
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
6. Field-to-Remote Transfer & Learning Path SVG
     -------------------------------------------------------------------------- */
  function buildLearningTransferSvg(card, selectedIndex) {
    const nodes = card.nodes || [];
    const rowY = [44, 106, 168, 230];

    const rowsMarkup = nodes
      .map((node, i) => {
        const y = rowY[i] || 44 + i * 62;
        const isSelected = i === selectedIndex;
        return `
          <g class="svg-node ${isSelected ? "is-selected" : ""}"
             data-diagram-id="${escapeSvg(card.id)}"
             data-node-index="${i}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="${escapeSvg(node.fromLabel + " -> " + node.title)}">
            <rect x="16" y="${y - 23}" width="336" height="46" rx="10" class="svg-card-box" />
            <text x="184" y="${y + 5}" text-anchor="middle" class="svg-node-sub">${escapeSvg(node.fromLabel)}</text>

            <line x1="352" y1="${y}" x2="468" y2="${y}" class="svg-track-bg" />
            <line x1="352" y1="${y}" x2="468" y2="${y}" stroke="#38BDF8" class="svg-track-anim" />
            <circle cx="410" cy="${y}" r="11" class="svg-node-core" />
            <text x="410" y="${y + 4}" text-anchor="middle" class="svg-node-num">→</text>

            <rect x="468" y="${y - 23}" width="376" height="46" rx="10" class="svg-card-box" />
            <text x="656" y="${y + 5}" text-anchor="middle" class="svg-node-title">${escapeSvg(node.title)}</text>
          </g>
        `;
      })
      .join("");

    return `
      <svg class="workflow-svg" viewBox="0 0 860 274" role="img" aria-label="${escapeSvg(card.title)}">
        ${rowsMarkup}
      </svg>
    `;
  }

  function renderDiagramSvg(card, selectedIndex) {
    switch (card.type) {
      case "career-timeline":
        return buildCareerTimelineSvg(card, selectedIndex);
      case "records-pipeline":
        return buildRecordsWorkflowSvg(card, selectedIndex);
      case "content-review":
        return buildContentReviewSvg(card, selectedIndex);
      case "emergency-flow":
        return buildEmergencyFlowSvg(card, selectedIndex);
      case "skills-map":
        return buildSkillsMapSvg(card, selectedIndex);
      case "learning-transfer":
        return buildLearningTransferSvg(card, selectedIndex);
      default:
        return buildRecordsWorkflowSvg(card, selectedIndex);
    }
  }

  function renderInspectorContent(card, nodeIndex, inspectHint) {
    const nodes = card.nodes || [];
    const active = nodes[nodeIndex] || nodes[0];
    if (!active) return "";

    return `
      <div class="diagram-inspector-head">
        <span class="inspector-badge">${escapeSvg(active.tag || active.period || "")}</span>
        <span class="inspector-hint">${escapeSvg(inspectHint || "")}</span>
      </div>
      <h4 class="inspector-title">${escapeSvg(active.title)}</h4>
      <p class="inspector-detail">${escapeSvg(active.detail)}</p>
      ${
        active.tools
          ? `<p class="inspector-tools"><strong>${escapeSvg(active.toolsLabel || "Focus")}:</strong> ${escapeSvg(
              active.tools
            )}</p>`
          : ""
      }
    `;
  }

  function renderAll(locale) {
    const grid = document.getElementById("workflows-grid");
    if (!grid || !locale || !locale.workflows || !Array.isArray(locale.workflows.cards)) return;

    const inspectHint = locale.workflows.inspectHint || "Click or select any node to inspect details";

    grid.innerHTML = locale.workflows.cards
      .map((card) => {
        if (activeNodeState[card.id] === undefined) {
          activeNodeState[card.id] = 0;
        }
        const selectedIdx = activeNodeState[card.id];
        const isWide = card.layout === "wide";

        return `
          <article class="workflow-card interactive-card ${isWide ? "workflow-card-wide" : ""}" id="${escapeSvg(
          card.id
        )}">
            <div class="workflow-card-top">
              <span class="workflow-tag">${escapeSvg(card.tag)}</span>
              <h3>${escapeSvg(card.title)}</h3>
              <p>${escapeSvg(card.description)}</p>
            </div>

            <div class="svg-stage" data-svg-stage="${escapeSvg(card.id)}">
              ${renderDiagramSvg(card, selectedIdx)}
            </div>

            <div class="diagram-inspector" id="inspector-${escapeSvg(card.id)}" aria-live="polite">
              ${renderInspectorContent(card, selectedIdx, inspectHint)}
            </div>
          </article>
        `;
      })
      .join("");

    bindDiagramInteractions(locale);
  }

  function bindDiagramInteractions(locale) {
    const grid = document.getElementById("workflows-grid");
    if (!grid) return;

    const inspectHint = (locale.workflows && locale.workflows.inspectHint) || "";

    function selectNode(diagramId, nodeIndex) {
      const card = locale.workflows.cards.find((c) => c.id === diagramId);
      if (!card) return;

      activeNodeState[diagramId] = nodeIndex;

      const stage = grid.querySelector(`[data-svg-stage="${diagramId}"]`);
      if (stage) {
        stage.querySelectorAll(".svg-node").forEach((nodeEl) => {
          const idx = Number(nodeEl.getAttribute("data-node-index"));
          const active = idx === nodeIndex;
          nodeEl.classList.toggle("is-selected", active);
          nodeEl.setAttribute("aria-pressed", String(active));
        });
      }

      const inspector = document.getElementById(`inspector-${diagramId}`);
      if (inspector) {
        inspector.innerHTML = renderInspectorContent(card, nodeIndex, inspectHint);
        if (typeof gsap !== "undefined" && !prefersReducedMotion()) {
          gsap.fromTo(
            inspector,
            { opacity: 0.45, y: 4 },
            { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform" }
          );
        }
      }
    }

    grid.querySelectorAll(".svg-node").forEach((nodeEl) => {
      nodeEl.addEventListener("click", () => {
        const diagramId = nodeEl.getAttribute("data-diagram-id");
        const nodeIndex = Number(nodeEl.getAttribute("data-node-index"));
        selectNode(diagramId, nodeIndex);
      });

      nodeEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const diagramId = nodeEl.getAttribute("data-diagram-id");
          const nodeIndex = Number(nodeEl.getAttribute("data-node-index"));
          selectNode(diagramId, nodeIndex);
        }
      });
    });
  }

  function animateDiagrams() {
    diagramTriggers.forEach((st) => {
      if (st && typeof st.kill === "function") st.kill();
    });
    diagramTriggers = [];

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || prefersReducedMotion()) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".workflow-card").forEach((cardEl) => {
      const tracks = cardEl.querySelectorAll(".svg-track-anim");
      const nodes = cardEl.querySelectorAll(".svg-node");

      tracks.forEach((path) => {
        if (typeof path.getTotalLength === "function") {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cardEl,
          start: "top 82%",
          once: true
        }
      });

      if (tracks.length) {
        tl.to(tracks, {
          strokeDashoffset: 0,
          duration: 1.15,
          stagger: 0.12,
          ease: "power2.inOut"
        });
      }

      if (nodes.length) {
        tl.from(
          nodes,
          {
            opacity: 0,
            y: 10,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform"
          },
          tracks.length ? "-=0.75" : 0
        );
      }

      if (tl.scrollTrigger) {
        diagramTriggers.push(tl.scrollTrigger);
      }
    });
  }

  window.PortfolioDiagrams = {
    renderAll,
    animateDiagrams
  };
})();