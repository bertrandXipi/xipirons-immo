/* ==========================================================================
   Xipirons Immobilier — interactions (zéro dépendance)
   - Courbes de niveau topographiques animées (portage fidèle de Contours.tsx)
   - Header pilule compact + surligneur de section active + menu mobile accessible
   - Reveals progressifs [data-reveal]
   - Modale démo 3D lazy-loaded au clic (iframe Saint-Sornin)
   - Copie e-mail 1 clic + toast
   ========================================================================== */

(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 1. Courbes de niveau topographiques (Contours.tsx) ---------- */
  function initContours() {
    const svg = document.querySelector("[data-contours]");
    if (!svg) return;

    const W = 1440;
    const H = 900;
    const CONTOUR_LINES = 28;
    const MASTER = 17;
    const STEP = 16;
    const SVG_NS = "http://www.w3.org/2000/svg";

    function field(x, y0, t) {
      const hill =
        90 *
        Math.exp(-((x - 1040) ** 2) / (2 * 280 ** 2)) *
        Math.exp(-((y0 - 400) ** 2) / (2 * 240 ** 2));
      return (
        y0 -
        hill +
        46 * Math.sin(x * 0.0034 + y0 * 0.004 + t * 0.26) +
        22 * Math.sin(x * 0.0085 - y0 * 0.006 - t * 0.19) +
        9 * Math.sin(x * 0.019 + y0 * 0.01 + t * 0.33)
      );
    }

    function buildPath(i, t) {
      const y0 = H * (0.06 + (0.9 * i) / (CONTOUR_LINES - 1));
      let d = "";
      for (let x = -STEP; x <= W + STEP; x += STEP) {
        d += `${x === -STEP ? "M" : "L"}${x} ${field(x, y0, t).toFixed(1)}`;
      }
      return d;
    }

    let paths = Array.from(svg.querySelectorAll("path[data-line]"));
    if (paths.length === 0) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < CONTOUR_LINES; i++) {
        const el = document.createElementNS(SVG_NS, "path");
        el.setAttribute("data-line", "");
        el.setAttribute("class", i === MASTER ? "contour-master" : "contour");
        el.setAttribute("d", buildPath(i, 0));
        frag.appendChild(el);
      }
      svg.appendChild(frag);
      paths = Array.from(svg.querySelectorAll("path[data-line]"));
    }

    let raf = 0;
    let visible = true;
    let t = 0;
    let last = 0;
    let frame = 0;

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (last) t += Math.min(now - last, 100) / 1000;
      last = now;
      if (frame++ % 2) return;
      for (let i = 0; i < paths.length; i++) {
        paths[i].setAttribute("d", buildPath(i, t));
      }
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }

    function sync() {
      const allowed =
        visible &&
        !document.hidden &&
        !reducedMotionQuery.matches &&
        document.documentElement.dataset.motion !== "off";
      if (allowed && !raf) raf = requestAnimationFrame(tick);
      else if (!allowed) stop();
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        sync();
      });
      io.observe(svg);
    }

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", sync);
    }
    document.addEventListener("visibilitychange", sync);
    sync();
  }

  /* ---------- 2. Header compact + menu mobile + section active ---------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    const toggle = document.getElementById("nav-toggle");
    const toggleLabel = toggle ? toggle.querySelector("[data-toggle-label]") : null;
    const navList = document.getElementById("nav-list");

    if (header) {
      const COMPACT_AT = 400;
      let raf = 0;
      const updateCompact = () => {
        raf = 0;
        header.setAttribute("data-compact", window.scrollY > COMPACT_AT ? "true" : "false");
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(updateCompact);
      };
      updateCompact();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    if (toggle && navList) {
      let isOpen = false;

      const setOpen = (next, restoreFocus) => {
        isOpen = next;
        toggle.setAttribute("aria-expanded", next ? "true" : "false");
        navList.setAttribute("data-open", next ? "true" : "false");
        if (toggleLabel) toggleLabel.textContent = next ? "Fermer" : "Menu";
        if (next) {
          const firstLink = navList.querySelector("a");
          if (firstLink) firstLink.focus();
        } else if (restoreFocus) {
          toggle.focus();
        }
      };

      toggle.addEventListener("click", () => setOpen(!isOpen, false));

      navList.addEventListener("click", (e) => {
        if (e.target && e.target.closest("a") && isOpen) {
          setOpen(false, false);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen) {
          e.preventDefault();
          setOpen(false, true);
        }
      });

      document.addEventListener("pointerdown", (e) => {
        if (!isOpen) return;
        const target = e.target;
        if (!navList.contains(target) && !toggle.contains(target)) {
          setOpen(false, false);
        }
      });
    }

    // Surligneur vert #06f274 sur l'ancre active pendant le scroll
    const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    if (navLinks.length > 0 && "IntersectionObserver" in window) {
      const map = new Map();
      navLinks.forEach((link) => {
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (target) map.set(target, link);
      });

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((l) => l.removeAttribute("aria-current"));
            const activeLink = map.get(entry.target);
            if (activeLink) activeLink.setAttribute("aria-current", "true");
          });
        },
        { rootMargin: "-30% 0px -55% 0px" }
      );
      map.forEach((_, section) => io.observe(section));
    }
  }

  /* ---------- 3. Reveals progressifs [data-reveal] ---------- */
  function initReveals() {
    if (reducedMotionQuery.matches) return;
    if (!("IntersectionObserver" in window)) return;

    const els = Array.from(document.querySelectorAll("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight
    );
    if (els.length === 0) return;

    const show = (el) => el.removeAttribute("data-armed");
    const showAll = () => els.forEach(show);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px" }
    );

    els.forEach((el) => {
      el.setAttribute("data-armed", "");
      io.observe(el);
    });

    window.addEventListener(
      "scroll",
      () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
          showAll();
        }
      },
      { passive: true }
    );

    window.setTimeout(showAll, 4500);
  }

  /* ---------- 4. Modale démo 3D interactive (iframe lazy-loaded au clic) ---------- */
  function initDemoModal() {
    const modal = document.getElementById("demo-modal");
    const body = document.getElementById("demo-modal-body");
    const closeBtn = document.getElementById("demo-modal-close");
    const triggers = Array.from(document.querySelectorAll("[data-open-demo]"));
    if (!modal || !body || !closeBtn || triggers.length === 0) return;

    const DEMO_URL = "https://terrain-saint-sornin.xipirons.fr/";
    let lastTrigger = null;
    let iframeMounted = false;

    function openModal(triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      if (!iframeMounted) {
        const iframe = document.createElement("iframe");
        iframe.src = DEMO_URL;
        iframe.title = "Studio 3D interactif — Terrain de Saint-Sornin (Xipirons)";
        iframe.className = "demo-modal-iframe";
        iframe.loading = "eager";
        iframe.allow = "fullscreen; accelerometer; gyroscope";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        body.appendChild(iframe);
        iframeMounted = true;
      }
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    triggers.forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(el);
      });
    });

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        e.preventDefault();
        closeModal();
      }
    });
  }

  /* ---------- 5. Copie e-mail 1 clic + toast ---------- */
  function initCopyEmail() {
    const buttons = Array.from(document.querySelectorAll("[data-copy-email]"));
    const toast = document.getElementById("toast");
    let toastTimer = 0;

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.setAttribute("data-visible", "true");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.setAttribute("data-visible", "false");
      }, 2800);
    }

    async function copyText(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          // Fallback ci-dessous
        }
      }
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const email = btn.getAttribute("data-copy-email") || "bertrand@xipirons.fr";
        const ok = await copyText(email);
        const status = document.querySelector("[data-copy-status]");
        if (ok) {
          if (status) status.textContent = "Adresse copiée.";
          showToast(`${email} copié dans le presse-papiers.`);
        } else {
          if (status) status.textContent = "Sélectionnez l'adresse manuellement.";
          showToast("Copie impossible : sélectionnez l'adresse.");
        }
      });
    });
  }

  /* ---------- Initialisation ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initContours();
    initHeader();
    initReveals();
    initDemoModal();
    initCopyEmail();
  });
})();
