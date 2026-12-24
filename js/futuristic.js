(() => {
  "use strict";

  const input = document.getElementById("fxTermInput");
  const output = document.getElementById("fxTermOutput");
  if (!input || !output) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const commands = {
    help: "Commands: whoami, skills, projects, experience, contact, theme, top, email, resume, clear",
    whoami:
      "Nikhil Sharma — Python Backend Developer, almost 4 years building production backend systems",
    skills:
      "Python • Django • DRF • FastAPI • PostgreSQL • MySQL • Redis • AWS • Docker • Linux • Nginx • Gunicorn • Webhooks • WhatsApp Business API • AWS SES",
    projects:
      "WhatsApp/SMS SaaS • Bulk Email SaaS • Outbound Calling • Wallet Billing • Webhook Automation • Kype AI Alerts • Agentic Image-to-Video • Namo Sewa • RAG Chatbot",
    experience:
      "Python Developer @ ITSolution4India (Oct 2025–Present) • Junior Web Developer @ Gaurish Technologies (Jun 2023–Sep 2025)",
    contact:
      "Email ns998011@gmail.com • LinkedIn / GitHub linked in footer and contact section.",
    clear: "__CLEAR__",
  };

  const print = (text, cls = "fx-term-line") => {
    const line = document.createElement("div");
    line.className = cls;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  };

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

  const actions = {
    theme: () => {
      document.getElementById("themeToggle")?.click();
      print("Theme switched.", "fx-term-ok");
    },
    top: () => {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      print("Scrolling to top.", "fx-term-ok");
    },
    email: async () => {
      const ok = await copyText("ns998011@gmail.com");
      print(ok ? "Email copied: ns998011@gmail.com" : "Copy failed — email is ns998011@gmail.com", ok ? "fx-term-ok" : "fx-term-warn");
    },
    resume: () => {
      const link = document.querySelector('a[href="resume.pdf"][download]') || [...document.querySelectorAll("a")].find((a) => a.href.includes("resume.pdf"));
      if (link) {
        link.click();
        print("Opening resume.pdf", "fx-term-ok");
      } else {
        print("Resume link not found.", "fx-term-warn");
      }
    },
  };

  const typeResponse = (text, done) => {
    if (reduced) {
      print(text);
      done?.();
      return;
    }
    let i = 0;
    const line = document.createElement("div");
    line.className = "fx-term-line";
    output.appendChild(line);
    const tick = () => {
      i += 2;
      line.textContent = text.slice(0, i);
      output.scrollTop = output.scrollHeight;
      if (i < text.length) setTimeout(tick, 12);
      else done?.();
    };
    tick();
  };

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    print(`nikhil@backend:~$ ${raw.trim()}`, "fx-term-dim");
    if (cmd === "clear") {
      output.innerHTML = "";
      return;
    }
    if (actions[cmd]) {
      actions[cmd]();
      return;
    }
    const response = commands[cmd] || `command not found: ${cmd} — try "help"`;
    typeResponse(response, () => {});
  };

  input.closest("form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    run(input.value);
    input.value = "";
  });

  print("Portfolio shell v4.0 — type `help` to explore.", "fx-term-dim");

  const hero = document.querySelector(".fx-hero");
  hero?.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    hero.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
})();
