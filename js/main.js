(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  const progress = document.getElementById("scrollProgress");
  const year = document.getElementById("year");
  const backToTop = document.getElementById("backToTop");

  if (year) year.textContent = String(new Date().getFullYear());

  const themeToggle = document.getElementById("themeToggle");
  const themeMedia = window.matchMedia("(prefers-color-scheme: light)");
  const getStoredTheme = () => {
    try { return localStorage.getItem("portfolio-theme"); } catch { return null; }
  };
  const setStoredTheme = (theme) => {
    try { localStorage.setItem("portfolio-theme", theme); } catch {}
  };
  const applyTheme = (theme, persist = false) => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f7f9ff" : "#060a14");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(theme === "light"));
      themeToggle.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
    }
    if (persist) setStoredTheme(theme);
  };

  const animateThemeSwitch = (button) => {
    if (prefersReducedMotion || !button) return;
    const rect = button.getBoundingClientRect();
    const burst = document.createElement("span");
    burst.className = "theme-switch-burst is-active";
    burst.style.left = `${rect.left + rect.width / 2}px`;
    burst.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(burst);
    window.setTimeout(() => burst.remove(), 800);

    button.classList.remove("is-switching");
    void button.offsetWidth;
    button.classList.add("is-switching");
    window.setTimeout(() => button.classList.remove("is-switching"), 650);
  };

  themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    animateThemeSwitch(themeToggle);
    applyTheme(nextTheme, true);
  });

  const onThemeMediaChange = (event) => {
    if (!getStoredTheme()) applyTheme(event.matches ? "light" : "dark");
  };
  if (themeMedia.addEventListener) themeMedia.addEventListener("change", onThemeMediaChange);
  else if (themeMedia.addListener) themeMedia.addListener(onThemeMediaChange);

  applyTheme(document.documentElement.dataset.theme || (themeMedia.matches ? "light" : "dark"));

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    header?.classList.toggle("scrolled", y > 12);
    backToTop?.classList.toggle("is-visible", y > 620);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
  };

  const closeNav = () => {
    header?.classList.remove("nav-open");
    document.body.classList.remove("menu-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "Open navigation");
  };

  navToggle?.addEventListener("click", () => {
    const open = header?.classList.toggle("nav-open");
    document.body.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });

  primaryNav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNav();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1279) closeNav();
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  const copyEmail = document.getElementById("copyEmail");
  const copyEmailLabel = copyEmail?.querySelector(".copy-email-label");
  const copyText = window.PortfolioUtils.copyText;
  copyEmail?.addEventListener("click", async () => {
    const ok = await copyText("ns998011@gmail.com");
    if (copyEmailLabel) {
      copyEmailLabel.textContent = ok ? "Copied" : "Copy failed";
      window.setTimeout(() => { copyEmailLabel.textContent = "Copy Email"; }, 1600);
    }
  });

  const supportsIntersectionObserver = "IntersectionObserver" in window;
  const revealElements = [...document.querySelectorAll(".reveal")];
  const canAnimateReveal = supportsIntersectionObserver && !prefersReducedMotion;

  const revealObserver = canAnimateReveal ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) markRevealed(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }) : null;

  function markRevealed(el, instant = false) {
    if (instant) el.classList.remove("js-pending");
    el.classList.add("visible");
    revealObserver?.unobserve(el);
  }

  if (!canAnimateReveal) {
    revealElements.forEach((el) => markRevealed(el, true));
    document.querySelectorAll(".metric-value[data-count]").forEach((el) => {
      const target = Number.parseFloat(el.dataset.count || "0");
      const decimals = Number.parseInt(el.dataset.decimals || "0", 10);
      el.textContent = `${target.toFixed(decimals)}${el.dataset.suffix || ""}`;
    });
  } else {
    const revealMargin = 96;
    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + revealMargin) {
        markRevealed(el, true);
      } else {
        el.classList.add("js-pending");
        revealObserver.observe(el);
      }
    });
  }

  /* Direct hash navigation / back-forward: reveal the target section instantly */
  const revealHashTarget = () => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (target.classList.contains("reveal")) markRevealed(target, true);
    target.querySelectorAll(".reveal").forEach((el) => markRevealed(el, true));
  };
  window.addEventListener("hashchange", revealHashTarget);
  window.addEventListener("load", revealHashTarget);
  revealHashTarget();

  const navLinks = [...document.querySelectorAll(".primary-nav a")].filter((a) => a.getAttribute("href")?.startsWith("#"));
  const sections = [...document.querySelectorAll("main section[id]")];
  const sectionObserver = supportsIntersectionObserver ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === id));
    });
  }, { rootMargin: "-38% 0px -55% 0px", threshold: 0 }) : null;

  sections.forEach((section) => sectionObserver?.observe(section));

  /* Sliding active-section indicator in the topbar */
  const navIndicator = document.createElement("span");
  navIndicator.className = "nav-indicator";
  navIndicator.setAttribute("aria-hidden", "true");
  primaryNav?.append(navIndicator);

  const updateNavIndicator = () => {
    if (!primaryNav || !navIndicator) return;
    const active = primaryNav.querySelector("a.active");
    if (!active || window.innerWidth < 1280) {
      navIndicator.style.opacity = "0";
      return;
    }
    navIndicator.style.width = `${active.offsetWidth}px`;
    navIndicator.style.left = `${active.offsetLeft}px`;
    navIndicator.style.opacity = "1";
  };

  const navIndicatorObserver = supportsIntersectionObserver ? new MutationObserver(updateNavIndicator) : null;
  primaryNav?.querySelectorAll("a").forEach((link) => navIndicatorObserver?.observe(link, { attributes: true, attributeFilter: ["class"] }));
  window.addEventListener("resize", updateNavIndicator);
  window.addEventListener("load", updateNavIndicator);
  updateNavIndicator();

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const animateMetric = (el) => {
    const target = Number.parseFloat(el.dataset.count || "0");
    const decimals = Number.parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1300;

    if (prefersReducedMotion || !Number.isFinite(target)) {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const start = performance.now();
    const render = (now) => {
      const progressValue = Math.min((now - start) / duration, 1);
      const value = target * easeOutCubic(progressValue);
      el.textContent = `${decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString()}${suffix}`;
      if (progressValue < 1) requestAnimationFrame(render);
    };

    el.textContent = `${decimals > 0 ? (0).toFixed(decimals) : "0"}${suffix}`;
    requestAnimationFrame(render);
  };

  const metricObserver = supportsIntersectionObserver ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateMetric(entry.target);
        metricObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.45 }) : null;

  document.querySelectorAll(".metric-value[data-count]").forEach((el) => metricObserver?.observe(el));

  const projectsGrid = document.getElementById("projectsGrid");
  const projectsMore = document.getElementById("projectsMore");
  const toggleProjects = document.getElementById("toggleProjects");
  const projectsActions = document.querySelector(".projects-more-actions");
  const projectCards = projectsGrid && projectsMore
    ? [...projectsGrid.querySelectorAll(".project-card"), ...projectsMore.querySelectorAll(".project-card")]
    : [];

  const projectColumns = () => {
    if (!projectsGrid) return 1;
    const gap = parseFloat(getComputedStyle(projectsGrid).columnGap) || 0;
    const width = projectsGrid.clientWidth;
    if (!width) return 1;
    return Math.max(1, Math.floor((width + gap) / (315 + gap)));
  };

  const layoutProjects = () => {
    if (!projectsGrid || !projectsMore || !projectCards.length) return;
    const cols = projectColumns();
    const visibleCount = Math.min(cols === 1 ? 4 : 6, projectCards.length);
    const hiddenCount = projectCards.length - visibleCount;
    const gridTemplate = `repeat(${cols}, minmax(315px, 1fr))`;
    projectsGrid.style.gridTemplateColumns = gridTemplate;
    projectsMore.style.gridTemplateColumns = gridTemplate;
    let mainPos = 0;
    let morePos = 0;
    projectCards.forEach((card, index) => {
      const inMain = index < visibleCount;
      const target = inMain ? projectsGrid : projectsMore;
      const position = inMain ? mainPos++ : morePos++;
      const reference = target.children[position] || null;
      if (card !== reference) target.insertBefore(card, reference);
    });
    if (projectsActions) projectsActions.style.display = hiddenCount ? "" : "none";
    if (!hiddenCount) {
      projectsMore.classList.add("is-hidden");
      projectsMore.classList.remove("is-open", "is-closing");
      if (toggleProjects) {
        toggleProjects.textContent = "Show More Projects";
        toggleProjects.setAttribute("aria-expanded", "false");
      }
    }
  };

  let projectsResizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(projectsResizeTimer);
    projectsResizeTimer = window.setTimeout(layoutProjects, 150);
  });
  layoutProjects();

  const openProjectsMore = () => {
    if (!projectsMore || !projectsMore.classList.contains("is-hidden")) return;
    projectsMore.classList.remove("is-hidden", "is-closing");
    void projectsMore.offsetWidth;
    projectsMore.classList.add("is-open");
    toggleProjects?.setAttribute("aria-expanded", "true");
    if (toggleProjects) toggleProjects.textContent = "Show Less Projects";
  };

  const closeProjectsMore = () => {
    if (!projectsMore || projectsMore.classList.contains("is-closing")) return;
    if (projectsMore.classList.contains("is-hidden")) return;
    projectsMore.classList.remove("is-open");
    projectsMore.classList.add("is-closing");
    if (toggleProjects) toggleProjects.textContent = "Show More Projects";
    window.setTimeout(() => {
      projectsMore.classList.add("is-hidden");
      projectsMore.classList.remove("is-closing");
      toggleProjects?.setAttribute("aria-expanded", "false");
    }, 300);
  };

  toggleProjects?.addEventListener("click", () => {
    if (!projectsMore || projectsMore.classList.contains("is-closing")) return;
    if (projectsMore.classList.contains("is-hidden")) {
      openProjectsMore();
    } else {
      closeProjectsMore();
    }
  });

  // Category tags + filters
  const projectFilters = document.getElementById("projectFilters");
  const projectFilterCount = document.getElementById("projectFilterCount");
  const projectFilterButtons = projectFilters
    ? [...projectFilters.querySelectorAll(".project-filter")]
    : [];
  const projectTagLabels = {
    saas: "SaaS Platform",
    ai: "AI / ML",
    automation: "Automation",
    web: "Web App",
  };
  let projectsWasOpenBeforeFilter = false;

  projectCards.forEach((card) => {
    const meta = card.querySelector(".project-meta");
    const label = projectTagLabels[card.dataset.category];
    if (!meta || !label || meta.querySelector(".project-tag")) return;
    const tag = document.createElement("span");
    tag.className = "project-tag";
    tag.textContent = label;
    meta.appendChild(tag);
  });

  const replayFilterAnimation = () => {
    [projectsGrid, projectsMore].forEach((grid) => {
      if (!grid) return;
      grid.classList.remove("is-filtering");
      void grid.offsetWidth;
      grid.classList.add("is-filtering");
    });
  };

  const applyProjectFilter = (filter) => {
    projectFilterButtons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const match = filter === "all"
        || (filter === "verified" ? card.hasAttribute("data-verified") : card.dataset.category === filter);
      card.hidden = !match;
      if (match) visibleCount += 1;
    });

    if (projectFilterCount) {
      projectFilterCount.textContent = filter === "all"
        ? `${projectCards.length} projects`
        : filter === "verified"
          ? `${visibleCount} verified case ${visibleCount === 1 ? "study" : "studies"}`
          : `${visibleCount} of ${projectCards.length} projects`;
    }

    if (filter !== "all") {
      // Consolidate every card into the main grid so filtered results
      // flow side-by-side in a single grid instead of splitting across two.
      if (toggleProjects) toggleProjects.style.display = "none";
      projectsWasOpenBeforeFilter = Boolean(
        projectsMore && !projectsMore.classList.contains("is-hidden"),
      );
      projectCards.forEach((card) => projectsGrid.appendChild(card));
      projectsMore?.classList.add("is-hidden");
      projectsMore?.classList.remove("is-open", "is-closing");
      toggleProjects?.setAttribute("aria-expanded", "false");
    } else {
      if (toggleProjects) toggleProjects.style.display = "";
      layoutProjects();
      if (projectsWasOpenBeforeFilter) {
        projectsWasOpenBeforeFilter = false;
        openProjectsMore();
      }
    }

    replayFilterAnimation();
  };

  projectFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyProjectFilter(btn.dataset.filter));
  });
  if (projectFilterCount) {
    projectFilterCount.textContent = `${projectCards.length} projects`;
  }

  // Cursor spotlight on project cards (fine pointers only)
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const projectsSection = document.getElementById("projects");
    let spotlightRaf = 0;
    let pendingEvent = null;
    const applySpotlight = () => {
      spotlightRaf = 0;
      const event = pendingEvent;
      pendingEvent = null;
      if (!event) return;
      const card = event.target instanceof Element ? event.target.closest(".project-card") : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    projectsSection?.addEventListener("mousemove", (event) => {
      pendingEvent = event;
      if (!spotlightRaf) spotlightRaf = requestAnimationFrame(applySpotlight);
    }, { passive: true });
    projectsSection?.addEventListener("mouseout", (event) => {
      const card = event.target instanceof Element ? event.target.closest(".project-card") : null;
      if (card && !(event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) {
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "-30%");
      }
    }, { passive: true });
  }

  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const fields = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    subject: document.getElementById("subject"),
    message: document.getElementById("message"),
  };

  const setStatus = (message, type = "") => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status${type ? ` ${type}` : ""}`;
  };

  const setError = (field, message) => {
    const error = form?.querySelector(`[data-error="${field}"]`);
    fields[field]?.classList.toggle("invalid", Boolean(message));
    fields[field]?.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  };

  const clearErrors = () => Object.keys(fields).forEach((key) => setError(key, ""));

  Object.entries(fields).forEach(([key, field]) => {
    field?.addEventListener("input", () => setError(key, ""));
  });

  const validate = () => {
    clearErrors();
    let firstInvalid = null;
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const subject = fields.subject.value.trim();
    const message = fields.message.value.trim();

    if (name.length < 2) {
      setError("name", "Please enter your name.");
      firstInvalid ||= fields.name;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Please enter a valid email address.");
      firstInvalid ||= fields.email;
    }
    if (subject.length < 3) {
      setError("subject", "Please enter a subject.");
      firstInvalid ||= fields.subject;
    }
    if (message.length < 10) {
      setError("message", "Please enter at least 10 characters.");
      firstInvalid ||= fields.message;
    }

    return firstInvalid;
  };

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = submitButton?.innerHTML;
    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      subject: fields.subject.value.trim(),
      message: fields.message.value.trim(),
      website: form.querySelector('input[name="website"]')?.value || "",
    };

    setStatus("Sending your message…", "");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
      submitButton.style.opacity = "0.7";
    }

    const openMailtoFallback = (errorType = "generic") => {
      const subject = encodeURIComponent(`Portfolio contact: ${payload.subject}`);
      const body = encodeURIComponent(
        `Name: ${payload.name}\nEmail: ${payload.email}\nSubject: ${payload.subject}\n\n${payload.message}`,
      );
      
      let errorMessage = "";
      if (errorType === "network") {
        errorMessage = "Network error occurred. ";
      } else if (errorType === "server") {
        errorMessage = "Server error occurred. ";
      } else if (errorType === "timeout") {
        errorMessage = "Request timed out. ";
      }
      
      setStatus(`${errorMessage}Opening your email app instead...`, "error");
      window.location.href = `mailto:ns998011@gmail.com?subject=${subject}&body=${body}`;
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.ok && data.ok) {
        setStatus(data.message || "Thank you for reaching out! Your message has been sent successfully. Nikhil will get back to you soon.", "success");
        form.reset();
        
        // Clear success message after 5 seconds
        setTimeout(() => {
          setStatus("", "");
        }, 5000);
      } else if (response.status === 429) {
        // Rate limit exceeded
        setStatus(data.error || "Too many messages. Please try again later or email directly.", "error");
      } else if (response.status >= 500) {
        // Server error
        openMailtoFallback("server");
      } else {
        // Client error
        setStatus(data.error || "Unable to send message. Please check your input and try again.", "error");
      }
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === "AbortError") {
        openMailtoFallback("timeout");
      } else {
        openMailtoFallback("network");
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalLabel || "Send Message";
        submitButton.style.opacity = "1";
      }
    }
  });
})();
