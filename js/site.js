const pageLang = document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "zh";

function urlFor(lang) {
  const hash = location.hash || "";
  if (lang === "en") return pageLang === "en" ? `./${hash}` : `en/${hash}`;
  return pageLang === "zh" ? `./${hash}` : `../${hash}`;
}

const savedLang = localStorage.getItem("site-lang");
const prefersEnglish = (navigator.language || "").toLowerCase().startsWith("en");
if (savedLang === "en" || savedLang === "zh") {
  if (savedLang !== pageLang) location.replace(urlFor(savedLang));
} else if (pageLang === "zh" && prefersEnglish) {
  localStorage.setItem("site-lang", "en");
  location.replace(urlFor("en"));
}

document.querySelectorAll("[data-lang-switch]").forEach((link) => {
  link.addEventListener("click", () => {
    const next = link.dataset.langSwitch;
    localStorage.setItem("site-lang", next);
    const base = link.getAttribute("href").split("#")[0];
    link.href = `${base}${location.hash}`;
  });
});

const header = document.querySelector(".topbar");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const links = [...document.querySelectorAll(".site-nav a")];
// Only in-page hash links participate in scroll spy (external paths like museum/ are skipped).
const sections = links
  .map((link) => {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#") || href === "#") return null;
    try {
      return document.querySelector(href);
    } catch {
      return null;
    }
  })
  .filter(Boolean);

function setHeader() {
  header.classList.toggle("is-solid", window.scrollY > 24);
}

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
});

links.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach((link) => {
        const current = link.getAttribute("href") === `#${visible.target.id}`;
        if (current) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.4] }
  );
  sections.forEach((section) => spy.observe(section));
}

document.querySelectorAll('a[href^="http"]').forEach((link) => {
  link.target = "_blank";
  const rel = new Set((link.getAttribute("rel") || "").split(/\s+/).filter(Boolean));
  rel.add("noopener");
  rel.add("noreferrer");
  link.setAttribute("rel", [...rel].join(" "));
});

setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

document.querySelectorAll("[data-pager]").forEach((group) => {
  const shelf = group.querySelector(".shelf");
  const cards = shelf ? [...shelf.children] : [];
  const prev = group.querySelector("[data-page-prev]");
  const next = group.querySelector("[data-page-next]");
  const status = group.querySelector("[data-page-status]");
  const size = Math.max(1, Number(group.dataset.pageSize) || 4);
  const pages = Math.max(1, Math.ceil(cards.length / size));
  let page = 0;

  function render() {
    cards.forEach((card, index) => {
      const show = Math.floor(index / size) === page;
      card.hidden = !show;
    });
    if (status) status.textContent = `${page + 1} / ${pages}`;
    if (prev) prev.disabled = page <= 0;
    if (next) next.disabled = page >= pages - 1;
    group.hidden = cards.length === 0;
    const pager = group.querySelector(".pager");
    if (pager) pager.hidden = pages <= 1;
  }

  prev?.addEventListener("click", () => {
    if (page > 0) {
      page -= 1;
      render();
    }
  });
  next?.addEventListener("click", () => {
    if (page < pages - 1) {
      page += 1;
      render();
    }
  });
  render();
});

// Same character, Illustrious / Pony / MOSS bloodline: click switches cover + Civitai version.
document.querySelectorAll("[data-lineage-card]").forEach((card) => {
  const cover = card.querySelector("[data-lineage-cover]");
  const civLink = card.querySelector("[data-lineage-civitai]");
  const buttons = [...card.querySelectorAll(".lineage-btn[data-lineage]")];
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((other) => {
        other.setAttribute("aria-pressed", other === btn ? "true" : "false");
      });
      if (cover && btn.dataset.cover) cover.src = btn.dataset.cover;
      if (civLink && btn.dataset.civitai) civLink.href = btn.dataset.civitai;
      card.dataset.activeLineage = btn.dataset.lineage;
    });
  });
});
