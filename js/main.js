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
  copyEmail?.addEventListener("click", async () => {
    const ok = await copyText("ns998011@gmail.com");
    if (copyEmailLabel) {
      copyEmailLabel.textContent = ok ? "Copied" : "Copy failed";
      window.setTimeout(() => { copyEmailLabel.textContent = "Copy Email"; }, 1600);
    }
  });

  const supportsIntersectionObserver = "IntersectionObserver" in window;
  if (!supportsIntersectionObserver) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    document.querySelectorAll(".metric-value[data-count]").forEach((el) => {
      const target = Number.parseFloat(el.dataset.count || "0");
      const decimals = Number.parseInt(el.dataset.decimals || "0", 10);
      el.textContent = `${target.toFixed(decimals)}${el.dataset.suffix || ""}`;
    });
  }

  const revealObserver = supportsIntersectionObserver ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }) : null;

  document.querySelectorAll(".reveal").forEach((el) => revealObserver?.observe(el));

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
    const tracks = getComputedStyle(projectsGrid).gridTemplateColumns.split(" ").filter(Boolean);
    return Math.max(tracks.length, 1);
  };

  const layoutProjects = () => {
    if (!projectsGrid || !projectsMore || !projectCards.length) return;
    const cols = projectColumns();
    let visibleCount = Math.min(cols === 3 ? 9 : 8, projectCards.length);
    let hiddenCount = projectCards.length - visibleCount;
    if (hiddenCount > 0 && hiddenCount < cols) visibleCount = projectCards.length;
    hiddenCount = projectCards.length - visibleCount;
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

  toggleProjects?.addEventListener("click", () => {
    if (!projectsMore || projectsMore.classList.contains("is-closing")) return;

    const isOpen = !projectsMore.classList.contains("is-hidden");
    if (isOpen) {
      projectsMore.classList.remove("is-open");
      projectsMore.classList.add("is-closing");
      toggleProjects.textContent = "Show More Projects";
      window.setTimeout(() => {
        projectsMore.classList.add("is-hidden");
        projectsMore.classList.remove("is-closing");
        toggleProjects.setAttribute("aria-expanded", "false");
      }, 300);
      return;
    }

    projectsMore.classList.remove("is-hidden", "is-closing");
    void projectsMore.offsetWidth;
    projectsMore.classList.add("is-open");
    toggleProjects.setAttribute("aria-expanded", "true");
    toggleProjects.textContent = "Show Less Projects";
  });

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
