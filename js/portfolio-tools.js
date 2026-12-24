(() => {
  "use strict";

  const projects = window.PROJECT_DEEP_DIVES || [];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const norm = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  const copyText = async (text) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  };

  const openProject = (id) => {
    document.querySelector(`.project-card[data-project="${id}"] .project-deep-dive-btn`)?.click();
  };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const isTyping = () => {
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || document.activeElement?.isContentEditable;
  };

  /* Command palette */
  const paletteCommands = [
    { label: "Go to About", hint: "#about", run: () => scrollTo("about") },
    { label: "Go to Skills", hint: "#skills", run: () => scrollTo("skills") },
    { label: "Go to Experience", hint: "#experience", run: () => scrollTo("experience") },
    { label: "Go to Projects", hint: "#projects", run: () => scrollTo("projects") },
    { label: "Go to Engineering", hint: "#engineering", run: () => scrollTo("engineering") },
    { label: "Go to Impact", hint: "#impact", run: () => scrollTo("impact") },
    { label: "Go to Contact", hint: "#contact", run: () => scrollTo("contact") },
    { label: "Toggle theme", hint: "Ctrl+K", run: () => document.getElementById("themeToggle")?.click() },
    { label: "Copy email", hint: "ns998011@gmail.com", run: async () => { await copyText("ns998011@gmail.com"); } },
    { label: "Download resume", hint: "resume.pdf", run: () => document.querySelector('a[href="resume.pdf"][download]')?.click() },
    { label: "Back to top", hint: "scroll", run: () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }) },
    { label: "Show more projects", hint: "projects", run: () => document.getElementById("toggleProjects")?.click() },
    ...projects.map((project) => ({
      label: `Open ${project.title}`,
      hint: "Project",
      keywords: `${project.title} ${project.role} ${project.cardDescription} ${project.cardImpact}`,
      run: () => openProject(project.id),
    })),
  ];

  let palette = null;
  let paletteIndex = 0;
  let paletteItems = [];

  const buildPalette = () => {
    palette = document.createElement("div");
    palette.className = "cp-overlay";
    palette.hidden = true;
    palette.innerHTML = `
      <div class="cp-backdrop" data-cp-close></div>
      <div class="cp-panel" role="dialog" aria-modal="true" aria-label="Command palette">
        <input class="cp-input" type="text" placeholder="Type a command or project…" aria-label="Command palette" />
        <div class="cp-list" role="listbox"></div>
        <p class="cp-footer">↑↓ navigate · Enter run · Esc close · Ctrl/⌘+K toggle · ? shortcuts</p>
      </div>`;
    document.body.append(palette);
    palette.querySelector("[data-cp-close]").addEventListener("click", closePalette);
    palette.querySelector(".cp-input").addEventListener("input", renderPaletteItems);
    palette.querySelector(".cp-input").addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        movePalette(event.key === "ArrowDown" ? 1 : -1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        runPaletteItem();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closePalette();
      }
    });
  };

  const renderPaletteItems = () => {
    if (!palette) return;
    const query = norm(palette.querySelector(".cp-input").value);
    paletteItems = paletteCommands.filter((command) => !query || norm(`${command.label} ${command.hint} ${command.keywords || ""}`).includes(query));
    paletteIndex = 0;
    const list = palette.querySelector(".cp-list");
    list.innerHTML = paletteItems.length
      ? paletteItems.map((command, index) => `<button type="button" class="cp-item${index === 0 ? " is-active" : ""}" role="option" data-index="${index}"><span>${command.label}</span><small>${command.hint}</small></button>`).join("")
      : `<p class="cp-empty">No commands found.</p>`;
    list.querySelectorAll(".cp-item").forEach((item) => item.addEventListener("click", () => { paletteIndex = Number(item.dataset.index); runPaletteItem(); }));
  };

  const movePalette = (direction) => {
    if (!paletteItems.length) return;
    paletteIndex = (paletteIndex + direction + paletteItems.length) % paletteItems.length;
    palette.querySelectorAll(".cp-item").forEach((item, index) => item.classList.toggle("is-active", index === paletteIndex));
    palette.querySelector(`.cp-item[data-index="${paletteIndex}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const runPaletteItem = () => {
    const command = paletteItems[paletteIndex];
    closePalette();
    command?.run();
  };

  const openPalette = () => {
    if (!palette) buildPalette();
    palette.hidden = false;
    void palette.offsetWidth;
    palette.classList.add("is-open");
    renderPaletteItems();
    palette.querySelector(".cp-input").focus();
  };

  const closePalette = () => {
    if (!palette) return;
    palette.classList.remove("is-open");
    palette.hidden = true;
  };

  document.addEventListener("keydown", (event) => {
    const dd = document.getElementById("projectDeepDive");
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (palette && !palette.hidden) closePalette(); else if (!dd || dd.hidden) openPalette();
      return;
    }
    if (event.key === "/" && !isTyping() && (!dd || dd.hidden) && (!palette || palette.hidden)) {
      event.preventDefault();
      openPalette();
    }
  });

  /* Project filters */
  const CATEGORY = {
    "whatsapp-saas": "Messaging",
    "bulk-email-saas": "Email",
    "calling-infrastructure": "Telephony",
    "wallet-billing": "Billing",
    "webhook-automation": "Integrations",
    "kype-alerts": "AI",
    "ecommerce-admin": "Full-stack",
    "image-to-video": "AI",
    "namo-sewa": "Civic",
    "rag-chatbot": "AI",
    "video-automation": "AI",
    "marketplace-automation": "Automation",
  };

  const filterState = { query: "", category: "all", autoOpenedMore: false };
  const projectText = (project, card) => norm(`${card?.textContent || ""} ${project?.title || ""} ${project?.role || ""} ${project?.cardDescription || ""} ${project?.cardImpact || ""} ${project?.hiring?.summary || ""} ${project?.team?.summary || ""} ${(project?.team?.stack || []).map((item) => `${item.name} ${item.why}`).join(" ")}`);

  const applyProjectFilters = () => {
    const cards = [...document.querySelectorAll(".project-card")];
    const more = document.getElementById("projectsMore");
    const toggle = document.getElementById("toggleProjects");
    const query = norm(filterState.query);
    const active = Boolean(query || filterState.category !== "all");
    let matches = 0;
    let matchesInMore = 0;

    cards.forEach((card) => {
      const index = cards.indexOf(card);
      const project = projects[index];
      const category = project ? CATEGORY[project.id] : "";
      const text = projectText(project, card);
      const show = (!query || text.includes(query)) && (filterState.category === "all" || category === filterState.category);
      card.classList.toggle("is-filtered-out", !show);
      if (show) {
        matches += 1;
        if (card.closest("#projectsMore")) matchesInMore += 1;
      }
    });

    const empty = document.getElementById("projectFiltersEmpty");
    if (empty) empty.hidden = !active || matches > 0;

    if (active && matchesInMore > 0 && more?.classList.contains("is-hidden") && !filterState.autoOpenedMore) {
      filterState.autoOpenedMore = true;
      more.classList.remove("is-hidden");
      void more.offsetWidth;
      more.classList.add("is-open");
      toggle?.setAttribute("aria-expanded", "true");
      if (toggle) toggle.textContent = "Show Less Projects";
    } else if ((!active || matchesInMore === 0) && filterState.autoOpenedMore && more) {
      filterState.autoOpenedMore = false;
      more.classList.remove("is-open");
      more.classList.add("is-closing");
      window.setTimeout(() => {
        more.classList.add("is-hidden");
        more.classList.remove("is-closing");
        toggle?.setAttribute("aria-expanded", "false");
        if (toggle) toggle.textContent = "Show More Projects";
      }, reduced ? 0 : 300);
    }
  };

  const initProjectFilters = () => {
    const firstGrid = document.querySelector(".projects-grid:not(.projects-more)");
    if (!firstGrid || document.getElementById("projectFilters")) return;
    const categories = [...new Set(projects.map((project) => CATEGORY[project.id]).filter(Boolean))];
    firstGrid.insertAdjacentHTML("beforebegin", `
      <div class="project-filters" id="projectFilters">
        <input id="projectSearch" type="search" placeholder="Search projects…" aria-label="Search projects" />
        <div class="project-filter-chips" role="group" aria-label="Project categories">
          <button type="button" class="project-filter-chip is-active" data-filter="all">All</button>
          ${categories.map((category) => `<button type="button" class="project-filter-chip" data-filter="${category}">${category}</button>`).join("")}
        </div>
        <p class="project-filters-empty" id="projectFiltersEmpty" hidden>No projects match your filters.</p>
      </div>`);
    document.getElementById("projectSearch").addEventListener("input", (event) => { filterState.query = event.target.value; applyProjectFilters(); });
    document.querySelectorAll(".project-filter-chip").forEach((chip) => chip.addEventListener("click", () => {
      document.querySelectorAll(".project-filter-chip").forEach((item) => item.classList.toggle("is-active", item === chip));
      filterState.category = chip.dataset.filter;
      applyProjectFilters();
    }));
  };

  /* Skill evidence */
  const projectHaystack = projects.map((project) => norm([
    project.title,
    project.role,
    project.cardDescription,
    project.cardImpact,
    project.hiring?.summary,
    project.hiring?.role,
    ...(project.hiring?.contributions || []),
    project.team?.summary,
    ...(project.team?.stack || []).map((item) => `${item.name} ${item.why}`),
    ...(project.team?.modules || []).map((item) => `${item.name} ${item.responsibility}`),
  ].join(" ")));

  const chipKeywords = (chip) => norm(chip).split(" ").filter((word) => word.length > 2 && !["and", "the", "for", "with", "apis", "api"].includes(word));

  const initSkillEvidence = () => {
    document.querySelectorAll(".skill-card").forEach((card) => {
      if (card.querySelector(".skill-evidence")) return;
      const chips = [...card.querySelectorAll(".chips span")].map((chip) => chip.textContent);
      const scores = projects.map((project, index) => {
        const hay = projectHaystack[index] || "";
        let score = 0;
        chips.forEach((chip) => {
          const keywords = chipKeywords(chip);
          score += keywords.filter((word) => hay.includes(word)).length;
          if (hay.includes(norm(chip))) score += 4;
        });
        return { project, score };
      }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
      if (!scores.length) return;
      const evidence = document.createElement("div");
      evidence.className = "skill-evidence";
      evidence.innerHTML = `<span>Used in</span><div class="skill-evidence-links">${scores.map(({ project }) => `<button type="button" class="skill-evidence-link" data-project="${project.id}">${project.title}</button>`).join("")}</div>`;
      evidence.querySelectorAll(".skill-evidence-link").forEach((button) => button.addEventListener("click", () => openProject(button.dataset.project)));
      card.append(evidence);
    });
  };

  /* Custom cursor */
  const initCustomCursor = () => {
    if (!window.matchMedia("(pointer: fine)").matches || reduced) return;
    document.documentElement.classList.add("has-custom-cursor");
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.append(dot, ring);

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    const moveDot = (clientX, clientY) => {
      x = clientX;
      y = clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    window.addEventListener("mousemove", (event) => moveDot(event.clientX, event.clientY), { passive: true });
    moveDot(x, y);

    const trail = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(trail);
    };
    trail();

    document.addEventListener("mouseover", (event) => {
      const target = event.target.closest("a, button, .project-card, .cp-item, .skill-evidence-link, .project-filter-chip, .dd-action, summary, [role='option']");
      ring.classList.toggle("is-hover", Boolean(target));
    });
    document.addEventListener("mousedown", () => ring.classList.add("is-click"));
    document.addEventListener("mouseup", () => ring.classList.remove("is-click"));
  };

  /* Floating tech icons with cursor repel */
  const FLOATERS = [
    ["Py", "Python", "#3776ab", 8, 12, 52, -8],
    ["Node", "Node.js", "#5fa04e", 82, 18, 46, 6],
    ["AI", "OpenAI", "#10a37f", 68, 58, 58, -5],
    ["Dj", "Django", "#4db6ac", 14, 46, 48, 10],
    ["DRF", "Django REST", "#49b0c5", 88, 38, 44, -12],
    ["Pg", "PostgreSQL", "#336791", 30, 78, 54, 4],
    ["My", "MySQL", "#00758f", 74, 82, 42, -6],
    ["Re", "Redis", "#dc382d", 6, 64, 40, 8],
    ["Celery", "Celery", "#37814a", 52, 8, 46, -4],
    ["Dk", "Docker", "#2496ed", 92, 70, 50, 7],
    ["AWS", "AWS", "#ff9900", 40, 30, 56, -10],
    ["Fa", "FastAPI", "#009688", 60, 88, 44, 5],
    ["Rq", "RabbitMQ", "#ff6600", 20, 90, 42, -7],
    ["SQL", "SQL", "#e38c00", 46, 52, 40, 9],
  ];

  const initTechFloaters = () => {
    const layer = document.createElement("div");
    layer.className = "tech-floaters";
    layer.setAttribute("aria-hidden", "true");
    FLOATERS.forEach(([label, name, color, left, top, size, rot], index) => {
      const el = document.createElement("div");
      el.className = "tech-floater";
      el.style.left = `${left}%`;
      el.style.top = `${top}%`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.innerHTML = `<div class="tech-floater-inner" style="--rot:${rot}deg;--accent:${color};font-size:${Math.round(size * 0.3)}px;animation-delay:${index * 0.55}s"><span title="${name}">${label}</span></div>`;
      layer.append(el);
    });
    document.body.append(layer);

    const meta = FLOATERS.map(([, , , left, top, size]) => ({ el: null, left, top, size }));
    const els = [...layer.children];
    meta.forEach((m, i) => { m.el = els[i]; });
    const positions = () => meta.map((m) => ({ el: m.el, cx: (m.left / 100) * window.innerWidth + m.size / 2, cy: (m.top / 100) * window.innerHeight + m.size / 2 }));
    let spots = positions();
    window.addEventListener("resize", () => { spots = positions(); });

    let tx = -9999;
    let ty = -9999;
    window.addEventListener("mousemove", (event) => { tx = event.clientX; ty = event.clientY; }, { passive: true });

    const repel = () => {
      spots.forEach((spot) => {
        const dx = spot.cx - tx;
        const dy = spot.cy - ty;
        const d = Math.hypot(dx, dy);
        const radius = 150;
        if (d < radius && d > 0.01) {
          const force = ((radius - d) / radius) * 64;
          spot.el.style.transform = `translate(${(dx / d) * force}px, ${(dy / d) * force}px)`;
        } else {
          spot.el.style.transform = "";
        }
      });
      requestAnimationFrame(repel);
    };
    repel();
  };

  /* Pointer effects: spotlight, magnetic buttons, avatar tilt */
  const initPointerEffects = () => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.querySelectorAll(".project-card, .skill-card, .metric-card, .timeline-card, .case-study, .contact-form, .avatar-card, .mini-card, .quote-card").forEach((card) => {
      card.classList.add("fx-spotlight");
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--sy", `${event.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll(".btn, .nav-resume, .theme-toggle").forEach((el) => {
      el.addEventListener("mousemove", (event) => {
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate(${dx * 0.12}px, ${dy * 0.16}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    const avatar = document.querySelector(".avatar-card");
    if (avatar) {
      avatar.classList.add("fx-tilt");
      avatar.addEventListener("mousemove", (event) => {
        const rect = avatar.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        avatar.style.transform = `perspective(700px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg)`;
      });
      avatar.addEventListener("mouseleave", () => { avatar.style.transform = ""; });
    }
  };

  /* Hero parallax */
  const initHeroParallax = () => {
    if (!window.matchMedia("(pointer: fine)").matches || reduced) return;
    const hero = document.querySelector(".fx-hero");
    const visual = hero?.querySelector(".fx-terminal");
    if (!hero || !visual) return;
    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const py = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      visual.style.transform = `translate3d(${(px * 10).toFixed(1)}px, ${(py * 8).toFixed(1)}px, 0)`;
    });
    hero.addEventListener("mouseleave", () => { visual.style.transform = ""; });
  };

  /* Type "hire" easter egg */
  const initHireEgg = () => {
    let buffer = "";
    const colors = ["#fde047", "#38bdf8", "#a78bfa", "#46d19a", "#fb7185"];
    const burst = () => {
      for (let i = 0; i < 42; i += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${4 + Math.random() * 92}%`;
        piece.style.background = colors[i % colors.length];
        piece.style.animationDelay = `${Math.random() * 0.35}s`;
        piece.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
        piece.style.setProperty("--drift", `${Math.random() * 120 - 60}px`);
        document.body.append(piece);
        window.setTimeout(() => piece.remove(), 2100);
      }
    };
    document.addEventListener("keydown", (event) => {
      if (isTyping() || event.key.length !== 1) { buffer = ""; return; }
      buffer = (buffer + event.key.toLowerCase()).slice(-4);
      if (buffer === "hire") {
        buffer = "";
        burst();
        scrollTo("contact");
      }
    });
  };

  /* Desktop section dot navigator */
  const initSectionDots = () => {
    const ids = ["about", "skills", "experience", "projects", "engineering", "impact", "contact"];
    const nav = document.createElement("nav");
    nav.className = "section-dots";
    nav.setAttribute("aria-label", "Section navigation");
    ids.forEach((id) => {
      const link = document.createElement("a");
      link.href = `#${id}`;
      link.dataset.target = id;
      link.setAttribute("aria-label", `Go to ${id}`);
      nav.append(link);
    });
    document.body.append(nav);
    const dots = [...nav.children];
    const spy = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let active = ids[0];
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) active = id;
      });
      dots.forEach((dot) => dot.classList.toggle("is-active", dot.dataset.target === active));
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  };

  /* Keyboard shortcuts + help overlay */
  const SHORTCUTS = [
    ["Ctrl / ⌘ + K", "Open command palette"],
    ["/", "Open command palette"],
    ["T", "Toggle dark / light theme"],
    ["?", "Show keyboard shortcuts"],
    ["Type “hire”", "Confetti + jump to contact"],
    ["Esc", "Close dialogs"],
  ];
  let helpModal = null;
  const buildHelp = () => {
    helpModal = document.createElement("div");
    helpModal.className = "cp-overlay sc-overlay";
    helpModal.hidden = true;
    helpModal.innerHTML = `
      <div class="cp-backdrop" data-sc-close></div>
      <div class="cp-panel sc-panel" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
        <div class="sc-head"><p class="dd-kicker">Shortcuts</p><h3>Keyboard shortcuts</h3></div>
        <div class="sc-list">${SHORTCUTS.map(([key, desc]) => `<div class="sc-row"><kbd>${key}</kbd><span>${desc}</span></div>`).join("")}</div>
        <p class="cp-footer">Press ? anytime to reopen</p>
      </div>`;
    document.body.append(helpModal);
    helpModal.querySelector("[data-sc-close]").addEventListener("click", () => { helpModal.hidden = true; });
  };
  const toggleHelp = () => {
    if (!helpModal) buildHelp();
    helpModal.hidden = !helpModal.hidden;
    helpModal.classList.toggle("is-open", !helpModal.hidden);
    if (!helpModal.hidden) helpModal.querySelector(".sc-panel")?.focus();
  };
  document.getElementById("kbdHelp")?.addEventListener("click", toggleHelp);
  document.addEventListener("keydown", (event) => {
    if (isTyping()) return;
    if (event.key === "?") { event.preventDefault(); toggleHelp(); return; }
    if (event.key.toLowerCase() === "t" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      document.getElementById("themeToggle")?.click();
    }
    if (event.key === "Escape" && helpModal && !helpModal.hidden) helpModal.hidden = true;
  });

  const init = () => {
    initCustomCursor();
    initTechFloaters();
    initPointerEffects();
    initHeroParallax();
    initHireEgg();
    initSectionDots();
    initProjectFilters();
    initSkillEvidence();
    applyProjectFilters();
  };
  document.addEventListener("DOMContentLoaded", init);
  if (document.readyState !== "loading") init();
})();
