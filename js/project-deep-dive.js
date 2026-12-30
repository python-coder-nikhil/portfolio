(() => {
  "use strict";

  const projects = window.PROJECT_DEEP_DIVES || [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let currentProject = null;
  let activeView = "hiring";
  let lastFocused = null;
  let closeTimer = null;
  let modal = null;
  let preview = null;
  let previewTrigger = null;
  let previewCloseTimer = null;
  let previewClosing = false;
  let cardsEnhanced = false;

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  const copyText = window.PortfolioUtils.copyText;

  const listHtml = (items = [], className = "dd-list") =>
    `<ul class="${className}">${items
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("")}</ul>`;

  const panel = (title, body, className = "") =>
    `<section class="dd-panel ${className}"><h3>${escapeHtml(title)}</h3>${body}</section>`;

  const enhanceProjectCards = () => {
    const cards = [...document.querySelectorAll(".project-card")];
    cards.forEach((card, index) => {
      // Match by the slug rendered into the HTML so a stale cached
      // project-data.js can never silently pair a card with the wrong
      // deep dive. Cards without a slug fall back to DOM order.
      const project = card.dataset.project
        ? projects.find((p) => p.id === card.dataset.project)
        : projects[index];
      if (!project) return;

      card.dataset.project = project.id;
      card.classList.add("has-deep-dive");

      const description = card.querySelector(".project-desc");
      if (description) description.textContent = project.cardDescription;

      const role = document.createElement("p");
      role.className = "project-role";
      role.innerHTML = '<span class="project-role-tag">Role</span>';
      const roleName = document.createElement("span");
      roleName.className = "project-role-name";
      roleName.textContent = project.role;
      role.append(roleName);
      card.querySelector(".project-top h3")?.insertAdjacentElement("afterend", role);

      const impact = card.querySelector(".project-impact");
      if (impact) {
        impact.textContent = "";
        const strong = document.createElement("strong");
        strong.textContent = "Key impact:";
        impact.append(strong, document.createTextNode(` ${project.cardImpact}`));
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary project-deep-dive-btn";
      button.dataset.project = project.id;
      button.setAttribute("aria-haspopup", "dialog");
      button.textContent = "Explore Project";

      const links = card.querySelector(".project-links");
      if (links) {
        links.prepend(button);
      } else {
        const actions = document.createElement("div");
        actions.className = "project-links project-card-actions";
        actions.append(button);
        card.append(actions);
      }
    });
  };

  const ensureDeepDiveCss = () => {
    if (document.querySelector('link[href^="css/deep-dive.css"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "css/deep-dive.css?v=20261229a";
    document.head.append(link);
  };

  const ensureModal = () => {
    if (modal) return modal;
    ensureDeepDiveCss();

    modal = document.createElement("div");
    modal.id = "projectDeepDive";
    modal.className = "dd-overlay";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="dd-backdrop" data-dd-close></div>
      <section class="dd-modal" role="dialog" aria-modal="true" aria-labelledby="ddTitle">
        <header class="dd-header">
          <div class="dd-header-main">
            <span class="dd-index" id="ddIndex"></span>
            <div class="dd-heading">
              <h2 id="ddTitle"></h2>
              <p id="ddRole"></p>
            </div>
          </div>
          <button class="dd-close" type="button" data-dd-close aria-label="Close project deep dive">×</button>
          <div class="dd-tabs" role="tablist" aria-label="Deep dive audience">
            <button type="button" role="tab" data-dd-view="hiring" aria-selected="true"><span class="dd-tab-num">1</span>I am a Hiring Manager</button>
            <button type="button" role="tab" data-dd-view="team" aria-selected="false"><span class="dd-tab-num">2</span>I am a Team Lead</button>
          </div>
        </header>
        <div class="dd-body" id="ddBody"></div>
      </section>
    `;

    document.body.append(modal);
    document.body.classList.add("dd-has-modal");

    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-dd-close]")) closeModal();
    });

    modal.querySelectorAll("[data-dd-view]").forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.ddView));
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key === "Tab") trapFocus(modal, event);
    });

    return modal;
  };

  const trapFocus = (container, event) => {
    const focusable = [
      ...container.querySelectorAll(
        'button:not([disabled]), [href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((element) => !element.closest("[hidden]"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && document.activeElement === last) {
      first.focus();
      event.preventDefault();
    }
  };

  const ensurePreview = () => {
    if (preview) return preview;
    preview = document.createElement("div");
    preview.id = "projectShowcasePreview";
    preview.className = "dd-preview-overlay";
    preview.hidden = true;
    preview.innerHTML = `
      <div class="dd-preview-backdrop" data-dd-preview-close></div>
      <section class="dd-preview-panel" role="dialog" aria-modal="true" aria-labelledby="ddPreviewTitle" aria-describedby="ddPreviewCaption">
        <div class="dd-preview-toolbar">
          <p class="dd-preview-title" id="ddPreviewTitle">Product preview</p>
          <button class="dd-preview-close" type="button" data-dd-preview-close aria-label="Close enlarged preview">×</button>
        </div>
        <div class="dd-preview-media"><img class="dd-preview-image" alt="" decoding="async"></div>
        <p class="dd-preview-caption" id="ddPreviewCaption"></p>
      </section>
    `;
    document.body.append(preview);

    preview.addEventListener("click", (event) => {
      if (event.target.closest("[data-dd-preview-close]")) closePreview();
    });

    document.addEventListener("keydown", (event) => {
      if (!preview || preview.hidden || !preview.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closePreview();
        return;
      }
      if (event.key === "Tab") {
        if (!preview.contains(document.activeElement)) {
          event.preventDefault();
          preview.querySelector(".dd-preview-close")?.focus();
          return;
        }
        trapFocus(preview, event);
      }
    });

    return preview;
  };

  const openPreview = (trigger) => {
    const showcase = currentProject?.showcase;
    if (!showcase?.src) return;

    previewTrigger = trigger;
    const overlay = ensurePreview();
    const image = overlay.querySelector(".dd-preview-image");
    image.src = showcase.src;
    image.alt = showcase.alt || showcase.caption || "Project preview";
    if (showcase.width) image.setAttribute("width", showcase.width);
    else image.removeAttribute("width");
    if (showcase.height) image.setAttribute("height", showcase.height);
    else image.removeAttribute("height");
    overlay.querySelector("#ddPreviewTitle").textContent = currentProject?.title || "Product preview";
    overlay.querySelector("#ddPreviewCaption").textContent = showcase.caption || "";

    window.clearTimeout(previewCloseTimer);
    previewClosing = false;
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add("is-open");
    modal?.setAttribute("aria-hidden", "true");
    window.requestAnimationFrame(() => overlay.querySelector(".dd-preview-close")?.focus());
  };

  const closePreview = (restoreFocus = true) => {
    if (!preview) return;
    const isOpen = !preview.hidden && preview.classList.contains("is-open");
    if (!isOpen && !previewClosing) return;

    preview.classList.remove("is-open");
    previewClosing = true;
    window.clearTimeout(previewCloseTimer);
    const trigger = previewTrigger;
    previewCloseTimer = window.setTimeout(() => {
      preview.hidden = true;
      previewClosing = false;
      modal?.removeAttribute("aria-hidden");
      if (restoreFocus && trigger instanceof HTMLElement && document.contains(trigger)) trigger.focus();
    }, reducedMotion ? 0 : 180);
  };

  const openProject = (id) => {
    const project = projects.find((item) => item.id === id);
    if (!project) return;

    currentProject = project;
    lastFocused = document.activeElement;
    ensureModal();

    modal.querySelector("#ddIndex").textContent = `Project ${project.index}`;
    modal.querySelector("#ddTitle").textContent = project.title;
    modal.querySelector("#ddRole").textContent = project.role;

    setView("hiring");
    modal.hidden = false;
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("dd-open");
    window.clearTimeout(closeTimer);
    window.requestAnimationFrame(() => modal.querySelector(".dd-close")?.focus());
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    closePreview(false);
    modal.classList.remove("is-open");
    document.body.classList.remove("dd-open");
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(
      () => {
        modal.hidden = true;
        if (lastFocused instanceof HTMLElement) lastFocused.focus();
      },
      reducedMotion ? 0 : 220,
    );
  };

  const setView = (view) => {
    if (!currentProject || !modal) return;
    activeView = view === "team" ? "team" : "hiring";
    modal.dataset.view = activeView;
    modal.querySelectorAll("[data-dd-view]").forEach((button) => {
      const selected = button.dataset.ddView === activeView;
      button.setAttribute("aria-selected", String(selected));
      button.classList.toggle("is-active", selected);
    });
    closePreview(false);
    const body = modal.querySelector("#ddBody");
    body.innerHTML = activeView === "team" ? renderTeamView(currentProject) : renderHiringView(currentProject);
    body.classList.toggle("dd-view-hiring", activeView === "hiring");
    body.classList.toggle("dd-view-team", activeView === "team");
    bindInteractions(body);
  };

  const renderShowcase = (project) => {
    const showcase = project.showcase;
    if (!showcase?.src) return "";

    const dimensions = [
      showcase.width ? `width="${escapeHtml(showcase.width)}"` : "",
      showcase.height ? `height="${escapeHtml(showcase.height)}"` : "",
    ].filter(Boolean).join(" ");
    const caption = escapeHtml(showcase.caption || "Product preview");

    return `
      <section class="dd-panel dd-showcase">
        <div class="dd-panel-head">
          <div><p class="dd-kicker">Visual showcase</p><h3>Product preview</h3></div>
          <span class="dd-showcase-tag">Click to enlarge</span>
        </div>
        <figure class="dd-showcase-figure">
          <button class="dd-showcase-button" type="button" data-dd-preview aria-label="Enlarge ${caption} preview">
            <img class="dd-showcase-image" src="${escapeHtml(showcase.src)}" alt="${escapeHtml(showcase.alt || showcase.caption || "Project preview")}" ${dimensions} loading="lazy" decoding="async">
            <span class="dd-showcase-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path><path d="M11 8v6M8 11h6"></path></svg><span>Enlarge</span></span>
          </button>
          <figcaption class="dd-showcase-caption">${caption}</figcaption>
        </figure>
      </section>
    `;
  };

  const renderHiringView = (project) => {
    const hiring = project.hiring || {};
    return `
      <div class="dd-stack dd-stack-lead">
        <section class="dd-panel dd-panel-lead">
          <p class="dd-kicker">What this project is</p>
          <p class="dd-summary">${escapeHtml(hiring.summary)}</p>
          ${project.links?.length ? `<div class="dd-links">${project.links.map((link) => `<a class="dd-link" href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`).join("")}</div>` : ""}
        </section>
        <section class="dd-panel">
          <p class="dd-kicker">Key impact</p>
          <p class="dd-impact-copy">${escapeHtml(project.cardImpact)}</p>
        </section>
      </div>
      <div class="dd-actions">
        <button type="button" class="dd-action" data-dd-discuss>Discuss this project</button>
        <button type="button" class="dd-action dd-action-ghost" data-dd-copy>Copy summary</button>
      </div>
      ${renderShowcase(project)}
      <div class="dd-grid-2 mt-5">
        ${panel("The problem", `<p class="dd-copy">${escapeHtml(hiring.problem)}</p>`)}
        ${panel("Why it mattered", `<p class="dd-copy">${escapeHtml(hiring.why)}</p>`)}
        ${panel("My role", `<p class="dd-copy">${escapeHtml(hiring.role)}</p>`)}
        ${panel("Business value", `<p class="dd-copy">${escapeHtml(hiring.value)}</p>`) }
      </div>
      <section class="dd-panel mt-5">
        <h3>How it works</h3>
        <ol class="dd-flow">
          ${(hiring.howItWorks || []).map((step, index) => `<li><span>${index + 1}</span><p>${escapeHtml(step)}</p></li>`).join("")}
        </ol>
      </section>
      <div class="dd-grid-2 mt-5">
        ${panel("What I contributed", listHtml(hiring.contributions))}
        ${panel("Achievements", `<div class="dd-chips">${(hiring.achievements || []).map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`)}
      </div>
      ${project.evidenceNote ? `<section class="dd-panel mt-5"><p class="dd-kicker">Evidence &amp; verification</p><p class="dd-copy">${escapeHtml(project.evidenceNote)}</p></section>` : ""}
    `;
  };

  const renderDatabasePanel = (database, projectId) => {
    if (!database) return "";
    const verified = projectId === "rag-chatbot";
    const entities = database.entities || [];
    const body = verified
      ? `<div class="dd-db-grid">${entities.map((entity) => `<article><h4>${escapeHtml(entity.name)}</h4><p><strong>Fields:</strong> ${escapeHtml((entity.fields || []).join(", "))}</p><p><strong>Relations:</strong> ${escapeHtml((entity.relations || []).join(", "))}</p></article>`).join("")}</div>`
      : `<div class="dd-chips">${entities.map((entity) => `<span>${escapeHtml(entity.name)}</span>`).join("")}</div>`;
    return panel(database.title || "Data model", `<p class="dd-copy dd-note">${escapeHtml(database.note || "")}</p>${body}`);
  };

  const renderTeamView = (project) => {
    const team = project.team || {};
    return `
      <section class="dd-panel">
        <p class="dd-kicker">Technical overview</p>
        <p class="dd-summary">${escapeHtml(team.summary)}</p>
        <div class="dd-stack-grid">
          ${(team.stack || []).map((item) => `<div class="dd-stack-item"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.why)}</span></div>`).join("")}
        </div>
      </section>

      <section class="dd-panel mt-5">
        <div class="dd-panel-head">
          <div><p class="dd-kicker">System architecture</p><h3>${escapeHtml(team.architecture?.title || "Architecture")}</h3></div>
          <span class="dd-legend"><i class="dd-legend-user"></i>User <i class="dd-legend-api"></i> API <i class="dd-legend-worker"></i> Worker <i class="dd-legend-data"></i> Data <i class="dd-legend-ai"></i> AI</span>
        </div>
        ${renderArchitecture(team.architecture)}
      </section>

      ${team.ingestionArchitecture ? `<section class="dd-panel mt-5"><div class="dd-panel-head"><div><p class="dd-kicker">Document ingestion</p><h3>${escapeHtml(team.ingestionArchitecture.title || "Document ingestion")}</h3></div><span class="dd-legend"><i class="dd-legend-user"></i>User <i class="dd-legend-api"></i> API <i class="dd-legend-worker"></i> Worker <i class="dd-legend-data"></i> Data <i class="dd-legend-ai"></i> AI</span></div>${renderArchitecture(team.ingestionArchitecture)}</section>` : ""}

      <section class="dd-panel mt-5">
        <h3>Core modules</h3>
        <div class="dd-module-grid">
          ${(team.modules || []).map((module) => `<article><h4>${escapeHtml(module.name)}</h4><p>${escapeHtml(module.responsibility)}</p></article>`).join("")}
        </div>
      </section>

      <section class="dd-panel mt-5">
        <div class="dd-panel-head">
          <div><p class="dd-kicker">End-to-end process</p><h3>${escapeHtml(team.workflowTitle || "Workflow")}</h3></div>
          <button class="dd-play" type="button" data-dd-play><span class="dd-play-ico" aria-hidden="true"><i></i><i></i><i></i></span>Run workflow</button>
        </div>
        <ol class="dd-workflow">
          ${(team.workflow || []).map((step, index) => `<li class="dd-workflow-step"><span>${index + 1}</span><div><h4>${escapeHtml(step.title)}</h4><p>${escapeHtml(step.detail)}</p></div></li>`).join("")}
        </ol>
      </section>

      <section class="dd-panel mt-5">
        <div class="dd-panel-head">
          <div><p class="dd-kicker">Request flow</p><h3>${escapeHtml(team.sequenceTitle || "Sequence")}</h3></div>
          <button class="dd-play" type="button" data-dd-play-sequence><span class="dd-play-ico" aria-hidden="true"><i></i><i></i><i></i></span>Play sequence</button>
        </div>
        ${renderSequence(team.sequence, team.sequenceTitle)}
      </section>

      <div class="dd-grid-2 mt-5">
        ${panel("APIs & endpoints", listHtml(team.apis))}
        ${panel("Auth & access", listHtml(team.auth))}
        ${panel("Data & state", listHtml(team.data))}
        ${panel("Async & reliability", listHtml(team.async))}
      </div>

      <section class="dd-panel mt-5">
        <h3>Engineering challenges & solutions</h3>
        <div class="dd-challenge-grid">
          ${(team.challenges || []).map((challenge) => `<article><h4>${escapeHtml(challenge.title)}</h4><p><strong>Problem</strong> ${escapeHtml(challenge.problem)}</p><p><strong>Solution</strong> ${escapeHtml(challenge.solution)}</p></article>`).join("")}
        </div>
      </section>

      <div class="dd-grid-2 mt-5">
        ${panel("My technical contribution", listHtml(team.contribution))}
        ${renderDatabasePanel(team.database, project.id)}
        ${project.planned?.length ? panel("Planned / not claimed", listHtml(project.planned)) : ""}
      </div>
    `;
  };

  const wrapLabel = (label, maxChars = 24, maxLines = 3) => {
    const words = String(label || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length <= maxChars || !current) {
        current = next;
      } else {
        lines.push(current);
        current = word;
      }
      if (lines.length === maxLines) break;
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 3) {
      lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1)}…`;
    }
    return lines.length ? lines : [""];
  };

  const nodeMarkup = (node, x, y) => {
    const nodeWidth = 190;
    const nodeHeight = 66;
    const lines = wrapLabel(node.label);
    const lineHeight = 13;
    const startY = nodeHeight / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
    return `<g class="dd-node dd-node-${escapeHtml(node.kind || "api")}" transform="translate(${x} ${y})">
      <rect width="${nodeWidth}" height="${nodeHeight}" rx="14"></rect>
      ${lines.map((line, index) => `<text x="${nodeWidth / 2}" y="${startY + index * lineHeight}" text-anchor="middle">${escapeHtml(line)}</text>`).join("")}
    </g>`;
  };

  const renderArchitecture = (diagram) => {
    const columns = diagram?.columns || [];
    if (!columns.length) return `<p class="dd-copy">Architecture diagram unavailable.</p>`;

    const nodeWidth = 190;
    const nodeHeight = 66;
    const colGap = 92;
    const rowGap = 30;
    const padX = 30;
    const padTop = 80;
    const padBottom = 40;
    // Extra horizontal space bowed-out vertical edges need on each side
    const vertBow = 56;
    const maxNodes = Math.max(...columns.map((column) => column.nodes.length));
    const columnStride = nodeWidth + colGap;
    const width = Math.max(780, padX * 2 + columns.length * columnStride - colGap + vertBow * 2 + 150);
    const columnHeight = maxNodes * nodeHeight + (maxNodes - 1) * rowGap;
    const height = padTop + columnHeight + padBottom;
    const positions = {};

    columns.forEach((column, columnIndex) => {
      // Shift every column right by vertBow so bowed vertical edges have room on the left
      const x = padX + vertBow + columnIndex * columnStride;
      const nodes = column.nodes || [];
      const totalHeight = nodes.length * nodeHeight + (nodes.length - 1) * rowGap;
      const startY = padTop + Math.max(0, (columnHeight - totalHeight) / 2);
      nodes.forEach((node, nodeIndex) => {
        const y = startY + nodeIndex * (nodeHeight + rowGap);
        positions[node.id] = {
          x,
          y,
          cx: x + nodeWidth / 2,
          cy: y + nodeHeight / 2,
          top: y,
          bottom: y + nodeHeight,
          left: x,
          right: x + nodeWidth,
          colIndex: columnIndex,
        };
      });
    });

    // Separate path markup from label markup so labels always render above nodes
    const edgePaths = [];
    const edgeLabels = [];

    (diagram.edges || []).forEach((edge) => {
      const source = positions[edge.from];
      const target = positions[edge.to];
      if (!source || !target) return;

      let x1, y1, x2, y2, c1x, c1y, c2x, c2y;
      let labelX, labelY;

      const sameCol = source.cx === target.cx;

      if (sameCol) {
        // Vertical edge within the same column.
        // Bow out to the right so the curve is visible and clear of the nodes.
        const goingDown = target.top > source.bottom - 1;
        x1 = source.cx;
        y1 = goingDown ? source.bottom : source.top;
        x2 = target.cx;
        y2 = goingDown ? target.top : target.bottom;
        // Control points bow right (+vertBow) so the curve clears the column
        c1x = source.cx + vertBow;
        c1y = y1;
        c2x = target.cx + vertBow;
        c2y = y2;
        // Label sits to the right of the bow midpoint
        labelX = source.cx + vertBow + 14;
        labelY = (y1 + y2) / 2;
      } else if (target.cx > source.cx) {
        // Forward edge (left to right)
        x1 = source.right;
        y1 = source.cy;
        x2 = target.left;
        y2 = target.cy;
        c1x = x1 + 42;
        c1y = y1;
        c2x = x2 - 42;
        c2y = y2;
        labelX = (x1 + x2) / 2;
        labelY = (y1 + y2) / 2 - 12;
      } else {
        // Backward edge (right to left)
        x1 = source.left;
        y1 = source.cy;
        x2 = target.right;
        y2 = target.cy;
        c1x = x1 - 42;
        c1y = y1;
        c2x = x2 + 42;
        c2y = y2;
        labelX = (x1 + x2) / 2;
        labelY = (y1 + y2) / 2 - 12;
      }

      edgePaths.push(
        `<path class="dd-edge" d="M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}" marker-end="url(#dd-arrow)"></path>`
      );

      if (edge.label) {
        edgeLabels.push(
          `<text class="dd-edge-label" x="${labelX}" y="${labelY}" text-anchor="${sameCol ? "start" : "middle"}">${escapeHtml(edge.label)}</text>`
        );
      }
    });

    const titleMarkup = columns.map((column, index) => {
      const x = padX + vertBow + index * columnStride + nodeWidth / 2;
      return `<text class="dd-column-title" x="${x}" y="34" text-anchor="middle">${escapeHtml(column.title)}</text>`;
    }).join("");

    const nodeMarkupSvg = columns.flatMap((column) =>
      (column.nodes || []).map((node) => {
        const pos = positions[node.id];
        return pos ? nodeMarkup(node, pos.x, pos.y) : "";
      }),
    ).join("");

    // Render order: edge paths → column titles → nodes → edge labels
    // This ensures labels are always visible above nodes
    return `<div class="dd-diagram-wrap"><svg class="dd-svg dd-architecture" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(diagram.title || "Architecture diagram")}">
      <defs><marker id="dd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" class="dd-arrow-head"></path></marker></defs>
      ${edgePaths.join("")}
      ${titleMarkup}
      ${nodeMarkupSvg}
      ${edgeLabels.join("")}
    </svg></div>`;
  };

  const renderSequence = (sequence, sequenceTitle = "") => {
    const actors = sequence?.actors || [];
    const messages = sequence?.messages || [];
    if (!actors.length || !messages.length) return `<p class="dd-copy">Sequence diagram unavailable.</p>`;

    const padX = 54;
    const actorWidth = 148;
    const actorHeight = 46;
    const top = 100;
    const messageGap = 58;
    const bottom = 34;
    const width = Math.max(760, padX * 2 + Math.max(1, actors.length - 1) * actorWidth + actorWidth);
    const height = top + messages.length * messageGap + bottom;
    const xFor = (index) => padX + index * ((width - padX * 2 - actorWidth) / Math.max(1, actors.length - 1)) + actorWidth / 2;

    // Wrap actor name into at most 2 lines of ≤14 chars
    const wrapActorName = (name) => {
      if (name.length <= 14) return [name];
      const slash = name.indexOf("/");
      if (slash > 0 && slash < name.length - 1) return [name.slice(0, slash + 1), name.slice(slash + 1)];
      const mid = Math.ceil(name.length / 2);
      const space = name.lastIndexOf(" ", mid) >= 1 ? name.lastIndexOf(" ", mid) : name.indexOf(" ", mid);
      if (space > 0) return [name.slice(0, space), name.slice(space + 1)];
      return [name.slice(0, 14), name.slice(14)];
    };

    const actorMarkup = actors.map((actor, index) => {
      const x = xFor(index) - actorWidth / 2;
      const y = 22;
      const lines = wrapActorName(actor);
      const lineH = 13;
      const textStartY = y + actorHeight / 2 - ((lines.length - 1) * lineH) / 2 + 4;
      const textMarkup = lines.map((line, li) =>
        `<text x="${xFor(index)}" y="${textStartY + li * lineH}" text-anchor="middle" class="dd-actor-label">${escapeHtml(line)}</text>`
      ).join("");
      return `<g class="dd-actor"><rect x="${x}" y="${y}" width="${actorWidth}" height="${actorHeight}" rx="12"></rect>${textMarkup}<line class="dd-lifeline" x1="${xFor(index)}" y1="${y + actorHeight}" x2="${xFor(index)}" y2="${height - bottom + 8}"></line></g>`;
    }).join("");

    const messageMarkup = messages.map((message, index) => {
      const y = top + index * messageGap;
      const fromX = xFor(message.from);
      const toX = xFor(message.to);
      const midX = (fromX + toX) / 2;
      const kind = escapeHtml(message.kind || "request");
      const labelWidth = Math.min(240, Math.max(80, message.label.length * 7 + 16));
      return `<g class="dd-seq-msg dd-seq-${kind}" data-seq-index="${index}">
        <line x1="${fromX}" y1="${y}" x2="${toX}" y2="${y}" marker-end="url(#dd-arrow-seq)"></line>
        <rect class="dd-seq-label-bg" x="${midX - labelWidth / 2}" y="${y - 22}" width="${labelWidth}" height="18" rx="9"></rect>
        <text class="dd-seq-label" x="${midX}" y="${y - 9}" text-anchor="middle">${escapeHtml(message.label)}</text>
      </g>`;
    }).join("");

    return `<div class="dd-sequence-wrap"><svg class="dd-svg dd-sequence" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(sequenceTitle || "Sequence diagram")}">
      <defs><marker id="dd-arrow-seq" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" class="dd-arrow-head"></path></marker></defs>
      ${actorMarkup}
      ${messageMarkup}
    </svg></div>`;
  };


  const clearTimers = (body) => {
    (body._ddTimers || []).forEach((timer) => window.clearTimeout(timer));
    body._ddTimers = [];
  };

  const later = (body, callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    body._ddTimers.push(timer);
  };

  const bindInteractions = (body) => {
    clearTimers(body);

    const previewButton = body.querySelector("[data-dd-preview]");
    previewButton?.addEventListener("click", () => openPreview(previewButton));

    body.querySelectorAll("[data-dd-play]").forEach((button) => {
      button.addEventListener("click", () => {
        const panelElement = button.closest(".dd-panel");
        const steps = [...panelElement.querySelectorAll(".dd-workflow-step")];
        steps.forEach((step) => step.classList.remove("is-active", "is-done"));
        button.classList.add("is-playing");
        const stopPlaying = () => button.classList.remove("is-playing");
        if (reducedMotion) {
          steps.forEach((step) => step.classList.add("is-done"));
          stopPlaying();
          return;
        }
        steps.forEach((step, index) => {
          later(body, () => {
            steps.forEach((item) => item.classList.remove("is-active"));
            if (index > 0) steps[index - 1].classList.add("is-done");
            step.classList.add("is-active");
          }, index * 700);
        });
        later(body, () => {
          steps.forEach((step) => {
            step.classList.remove("is-active");
            step.classList.add("is-done");
          });
        }, steps.length * 700 + 120);
        later(body, stopPlaying, steps.length * 700 + 200);
      });
    });

    body.querySelectorAll("[data-dd-play-sequence]").forEach((button) => {
      button.addEventListener("click", () => {
        const panelElement = button.closest(".dd-panel");
        const messages = [...panelElement.querySelectorAll(".dd-seq-msg")];
        messages.forEach((message) => message.classList.remove("is-active"));
        button.classList.add("is-playing");
        const stopPlaying = () => button.classList.remove("is-playing");
        if (reducedMotion) {
          messages.forEach((message) => message.classList.add("is-active"));
          stopPlaying();
          return;
        }
        messages.forEach((message, index) => {
          later(body, () => {
            messages.forEach((item) => item.classList.remove("is-active"));
            message.classList.add("is-active");
          }, index * 650);
        });
        later(body, stopPlaying, messages.length * 650 + 150);
      });
    });

    body.querySelector("[data-dd-discuss]")?.addEventListener("click", () => {
      const project = currentProject;
      closeModal();
      window.setTimeout(() => {
        const subject = document.getElementById("subject");
        const message = document.getElementById("message");
        if (subject) subject.value = `Project discussion: ${project?.title || ""}`;
        if (message) message.value = `Hi Nikhil, I reviewed your ${project?.title || "project"} project and would like to discuss it.\n\n`;
        document.getElementById("contact")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        subject?.focus();
      }, reducedMotion ? 0 : 240);
    });

    body.querySelector("[data-dd-copy]")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      const project = currentProject;
      const text = `${project?.title || ""}\n${project?.cardDescription || ""}\nKey impact: ${project?.cardImpact || ""}`;
      const ok = await copyText(text);
      button.textContent = ok ? "Copied" : "Copy failed";
      window.setTimeout(() => { button.textContent = "Copy summary"; }, 1600);
    });
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".project-deep-dive-btn");
    if (button?.dataset.project) openProject(button.dataset.project);
  });

  const enhanceOnce = () => {
    if (cardsEnhanced) return;
    cardsEnhanced = true;
    enhanceProjectCards();
  };

  document.addEventListener("DOMContentLoaded", enhanceOnce);
  if (document.readyState !== "loading") enhanceOnce();
})();
