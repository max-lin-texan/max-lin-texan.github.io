import { portfolio } from "./config.js";
import { initializeLab } from "./lab.js";

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const menuButton = document.querySelector("#menu-toggle");
const nav = document.querySelector("#nav-links");
const header = document.querySelector(".site-header");
const progressBar = document.querySelector("#progress-bar");
const backToTop = document.querySelector("#back-to-top");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function applyPublicContent() {
  document.querySelector("#hero-title").firstChild.textContent = portfolio.name;
  document.querySelectorAll(".brand-name").forEach((brand) => {
    brand.firstChild.textContent = `${portfolio.name.toUpperCase()} `;
  });
  document.querySelector(".footer-copy").lastChild.textContent = ` ${portfolio.name.toUpperCase()}`;
  document.title = `${portfolio.name} | Data Science Portfolio`;
  document.querySelector('link[rel="canonical"]').href = portfolio.website;
  document.querySelector('meta[property="og:url"]').content = portfolio.website;
  document.querySelector('meta[property="og:title"]').content = document.title;
  const heroMeta = document.querySelector(".hero-meta");
  heroMeta.replaceChildren();
  const metaGlyph = document.createElement("span");
  metaGlyph.className = "meta-glyph";
  metaGlyph.textContent = "∿";
  heroMeta.append(metaGlyph);
  [portfolio.university, portfolio.status, `Expected ${portfolio.graduation}`].forEach((value, index) => {
    if (index) {
      const separator = document.createElement("span");
      separator.textContent = "·";
      heroMeta.append(separator);
    }
    heroMeta.append(document.createTextNode(value));
  });
  document.querySelector("#year").textContent = new Date().getFullYear();
  document.querySelectorAll("[data-profile-link]").forEach((link) => {
    link.href = portfolio.github;
  });
  const profileName = new URL(portfolio.github).pathname.split("/").filter(Boolean).pop();
  document.querySelector("#github-username").textContent = `@${profileName}`;
  document.querySelector(".education-card h3").textContent = portfolio.degree;
  document.querySelector(".education-card .edu-info p:last-child").textContent = portfolio.university;
  document.querySelector(".education-card .edu-time b").textContent = portfolio.graduation;
  document.querySelector(".about-school h3").textContent = portfolio.university;
  document.querySelector(".year-number").textContent = portfolio.graduation.slice(-4);
  document.querySelector(".year-date").textContent = `${portfolio.graduation.split(" ")[0].toUpperCase()} · ${portfolio.university.toUpperCase()}`;
  const interestList = document.querySelector(".topic-pills");
  interestList.replaceChildren();
  portfolio.researchInterests.forEach((interest) => {
    const item = document.createElement("span");
    item.textContent = interest;
    interestList.append(item);
  });

  if (!portfolio.sections.skills || portfolio.skills.length === 0) {
    document.querySelector("#skills")?.remove();
    document.querySelector('[href="#skills"]')?.remove();
  } else {
    renderSkills();
  }
  if (!portfolio.sections.resume || !portfolio.resume) {
    document.querySelector('[data-resume]')?.remove();
  } else {
    const resumeLink = document.querySelector("[data-resume]");
    resumeLink.href = portfolio.resume;
    resumeLink.target = "_blank";
    resumeLink.rel = "noopener noreferrer";
    resumeLink.hidden = false;
  }
  if (!portfolio.email) {
    document.querySelector('[data-contact-email]')?.remove();
  }
  renderProjects();
}

function renderSkills() {
  const section = document.querySelector("#skills");
  const skills = portfolio.skills.filter((skill) => skill.name && skill.category);
  if (!skills.length) {
    section.remove();
    return;
  }
  section.hidden = false;
  const categories = ["All", ...new Set(skills.map((skill) => skill.category))];
  const filters = section.querySelector(".skill-filters");
  categories.forEach((category, index) => {
    const button = document.createElement("button");
    button.className = `filter-button${index === 0 ? " is-active" : ""}`;
    button.type = "button";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => {
      filters.querySelector(".is-active")?.classList.remove("is-active");
      filters.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
      section.querySelectorAll(".skill-card").forEach((card) => {
        card.hidden = category !== "All" && card.dataset.category !== category;
      });
    });
    filters.append(button);
  });
  const grid = section.querySelector("#skill-grid");
  skills.forEach((skill) => {
    const card = document.createElement("article");
    card.className = "bento-card skill-card span-3";
    card.dataset.category = skill.category;
    const category = document.createElement("p");
    category.className = "project-type";
    category.textContent = skill.category;
    const title = document.createElement("h3");
    title.textContent = skill.name;
    card.append(category, title);
    grid.append(card);
  });
  const navLink = document.createElement("a");
  navLink.href = "#skills";
  navLink.textContent = "Skills";
  nav.insertBefore(navLink, nav.querySelector('a[href="#work"]'));
}

function renderProjects() {
  const grid = document.querySelector("#project-grid");
  const filterGroup = document.querySelector(".filter-group");
  const approvedProjects = portfolio.projects.filter((project) => project.title && project.description);
  if (!portfolio.demonstrationMode || approvedProjects.length) {
    grid.replaceChildren();
    filterGroup.replaceChildren();
    const categories = [...new Set(approvedProjects.map((project) => project.category).filter(Boolean))];
    const filters = ["all", ...categories];
    filters.forEach((category, index) => {
      const button = document.createElement("button");
      button.className = `filter-button${index === 0 ? " is-active" : ""}`;
      button.type = "button";
      button.dataset.filter = category;
      button.textContent = category === "all" ? "All" : category;
      button.setAttribute("aria-pressed", String(index === 0));
      button.addEventListener("click", () => {
        filterGroup.querySelector(".is-active")?.classList.remove("is-active");
        filterGroup.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.classList.add("is-active");
        button.setAttribute("aria-pressed", "true");
        grid.querySelectorAll(".project-card").forEach((card) => {
          card.hidden = category !== "all" && card.dataset.category !== category;
        });
      });
      filterGroup.append(button);
    });
    approvedProjects.forEach((project) => {
      const card = document.createElement("article");
      card.className = "bento-card project-card project-small span-4";
      card.dataset.category = project.category || "";
      const info = document.createElement("div");
      info.className = "project-info";
      const type = document.createElement("p");
      type.className = "project-type";
      type.textContent = project.category || "APPROVED PROJECT";
      const title = document.createElement("h3");
      title.textContent = project.title;
      const description = document.createElement("p");
      description.className = "card-body";
      description.textContent = project.description;
      info.append(type, title, description);
      if (Array.isArray(project.tags) && project.tags.length) {
        const tags = document.createElement("div");
        tags.className = "project-tags";
        project.tags.forEach((value) => {
          const tag = document.createElement("span");
          tag.textContent = value;
          tags.append(tag);
        });
        info.append(tags);
      }
      [["Repository", project.repository], ["Demo", project.demo]].forEach(([label, rawUrl]) => {
        if (!rawUrl) return;
        try {
          const url = new URL(rawUrl);
          if (url.protocol !== "https:" || url.username || url.password) return;
          const link = document.createElement("a");
          link.className = "text-link approved-project-link";
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = `${label} ↗`;
          info.append(link);
        } catch {
          return;
        }
      });
      card.append(info);
      grid.append(card);
    });
    if (!approvedProjects.length) {
      const emptyState = document.createElement("article");
      emptyState.className = "project-note span-12";
      const message = document.createElement("p");
      message.textContent = "Project information will appear here only after it has been approved for publication.";
      emptyState.append(message);
      grid.append(emptyState);
    }
  }
  if (!portfolio.demonstrationMode) {
    document.querySelector(".work-disclaimer").hidden = true;
  }
}

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  themeButton.title = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;
  try {
    localStorage.setItem("max-lin-theme", theme);
  } catch {
    // Theme switching still works when storage is unavailable.
  }
}

function initializeTheme() {
  let savedTheme;
  try {
    savedTheme = localStorage.getItem("max-lin-theme");
  } catch {
    savedTheme = null;
  }
  setTheme(savedTheme === "light" ? "light" : "dark");
  themeButton.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
}

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("is-open");
  root.classList.remove("menu-open");
}

function initializeNavigation() {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open);
  });
  nav.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.hash === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => activeObserver.observe(section));

  let queued = false;
  const updateScrollState = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      backToTop.classList.toggle("is-visible", window.scrollY > 560);
      queued = false;
    });
  };
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "instant" : "smooth" }));
}

function initializeReveal() {
  const revealItems = document.querySelectorAll(".bento-card, .section-heading, .education-card, .lab-notice");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealItems.forEach((item) => observer.observe(item));
}

function initializeHeroArt() {
  const canvas = document.querySelector("#hero-canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  const points = [];
  const count = window.matchMedia("(max-width: 760px)").matches ? 180 : 360;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * index;
    points.push({ x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius, phase: (index * 0.37) % (Math.PI * 2) });
  }
  let frame;
  let rotation = 0;
  let pointerX = 0;
  let pointerY = 0;
  let inView = false;
  const start = () => {
    if (inView && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  };
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  };
  const draw = (timestamp) => {
    const { width, height } = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    const centerX = width * 0.5;
    const centerY = height * 0.49;
    const radius = Math.min(width, height) * 0.34;
    const speed = reduceMotion.matches ? 0 : 0.00009;
    rotation += speed * 16;
    const sin = Math.sin(rotation + pointerX * 0.1);
    const cos = Math.cos(rotation + pointerX * 0.1);
    const tilt = pointerY * 0.14;
    const sinTilt = Math.sin(tilt);
    const cosTilt = Math.cos(tilt);
    const projected = points.map((point) => {
      const x = point.x * cos - point.z * sin;
      const z = point.x * sin + point.z * cos;
      const y = point.y * cosTilt - z * sinTilt;
      const depthZ = point.y * sinTilt + z * cosTilt;
      const perspective = 1 / (1.55 - depthZ * 0.34);
      return {
        x: centerX + x * radius * perspective,
        y: centerY + y * radius * perspective,
        z: depthZ,
        depth: (depthZ + 1) / 2,
        phase: point.phase,
      };
    });
    for (let index = 0; index < projected.length; index += 1) {
      const point = projected[index];
      let nearby = 0;
      for (let next = index + 1; next < projected.length && nearby < 3; next += 1) {
        const candidate = projected[next];
        const dx = candidate.x - point.x;
        const dy = candidate.y - point.y;
        if (dx * dx + dy * dy < (radius * 0.16) ** 2) {
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(candidate.x, candidate.y);
          context.strokeStyle = `rgba(84, 150, 203, ${0.08 + Math.min(point.depth, candidate.depth) * 0.12})`;
          context.lineWidth = 0.65;
          context.stroke();
          nearby += 1;
        }
      }
    }
    const glow = context.createRadialGradient(centerX, centerY, radius * 0.04, centerX, centerY, radius * 1.2);
    glow.addColorStop(0, "rgba(34, 211, 238, .13)");
    glow.addColorStop(0.55, "rgba(99, 102, 241, .045)");
    glow.addColorStop(1, "rgba(8, 13, 25, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
    projected.sort((a, b) => a.depth - b.depth).forEach((point) => {
      const pulse = reduceMotion.matches ? 0.82 : 0.74 + Math.sin(timestamp * 0.001 + point.phase) * 0.18;
      const size = 0.8 + point.depth * 1.8;
      context.beginPath();
      context.arc(point.x, point.y, size, 0, Math.PI * 2);
      context.fillStyle = point.depth > 0.67
        ? `rgba(34, 211, 238, ${pulse * point.depth})`
        : `rgba(129, 140, 248, ${pulse * (0.32 + point.depth * 0.5)})`;
      context.fill();
    });
    frame = reduceMotion.matches ? null : requestAnimationFrame(draw);
  };
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) start();
    else stop();
  });
  canvas.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    if (reduceMotion.matches) start();
  });
  canvas.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (reduceMotion.matches) start();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  visibility.observe(canvas);
}

function initializeProjects() {
  document.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      const filterGroup = button.closest(".filter-group");
      if (!filterGroup) return;
      filterGroup.querySelector(".filter-button.is-active")?.classList.remove("is-active");
      filterGroup.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
      const filter = button.dataset.filter;
      document.querySelectorAll(".project-card").forEach((card) => {
        const visible = filter === "all" || card.dataset.category === filter;
        card.hidden = !visible;
      });
    });
  });
}

function initializeSpecialtyLabel() {
  if (reduceMotion.matches) return;
  const label = document.querySelector("#specialty-label");
  const specialties = ["DATA SCIENCE", "MACHINE LEARNING", "STATISTICAL ANALYSIS", "ARTIFICIAL INTELLIGENCE", "DATA VISUALIZATION"];
  let index = 0;
  window.setInterval(() => {
    if (document.hidden) return;
    label.classList.add("is-changing");
    window.setTimeout(() => {
      index = (index + 1) % specialties.length;
      label.textContent = specialties[index];
      label.classList.remove("is-changing");
    }, 180);
  }, 2800);
}

applyPublicContent();
initializeTheme();
initializeNavigation();
root.classList.add("js-ready");
initializeReveal();
initializeHeroArt();
initializeProjects();
initializeSpecialtyLabel();
initializeLab({ reduceMotion });
