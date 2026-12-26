const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}

// Light mode is the default. Persist the visitor's choice across all pages.
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;
const themeKey = "eran-portfolio-theme";
let savedTheme = "light";
try { savedTheme = localStorage.getItem(themeKey) || "light"; } catch (_) {}
root.setAttribute("data-theme", savedTheme === "dark" ? "dark" : "light");

function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = root.getAttribute("data-theme") === "dark";
  themeToggle.innerHTML = '<span class="theme-icon" aria-hidden="true">' + (isDark ? '☾' : '☀') + '</span>';
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
}

updateThemeButton();
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    try { localStorage.setItem(themeKey, nextTheme); } catch (_) {}
    updateThemeButton();
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();


// Animate the homepage portrait into the compact header avatar as it scrolls away.
(() => {
  const header = document.querySelector(".site-header");
  const brand = document.querySelector(".site-header .brand");
  const brandPhoto = document.querySelector(".site-header .brand-portrait");
  const heroPhoto = document.querySelector(".hero-portrait");
  if (!header || !brand || !brandPhoto) return;

  // Inner pages have no large hero portrait, so use the portrait in the logo immediately.
  if (!heroPhoto) {
    header.classList.add("logo-photo-active");
    return;
  }

  let active = false;
  let busy = false;
  let lastY = window.scrollY;
  let ticking = false;

  function flyPortrait(showPhoto) {
    if (busy || showPhoto === active) return;
    const fromEl = showPhoto ? heroPhoto : brandPhoto;
    const toEl = showPhoto ? brandPhoto : heroPhoto;
    const from = fromEl.getBoundingClientRect();
    const to = toEl.getBoundingClientRect();
    if (!from.width || !to.width) {
      active = showPhoto;
      header.classList.toggle("logo-photo-active", active);
      return;
    }
    busy = true;
    const clone = document.createElement("img");
    clone.src = heroPhoto.currentSrc || heroPhoto.src;
    clone.alt = "";
    clone.className = "portrait-flight";
    Object.assign(clone.style, {left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px"});
    document.body.appendChild(clone);
    if (showPhoto) header.classList.add("logo-photo-active");
    else header.classList.remove("logo-photo-active");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      Object.assign(clone.style, {left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px"});
    }));
    window.setTimeout(() => {
      clone.remove();
      active = showPhoto;
      header.classList.toggle("logo-photo-active", active);
      busy = false;
    }, 760);
  }

  function checkScroll() {
    ticking = false;
    const rect = heroPhoto.getBoundingClientRect();
    const shouldShow = rect.top < 78;
    if (shouldShow !== active && !busy) flyPortrait(shouldShow);
    lastY = window.scrollY;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(checkScroll);
    }
  }, {passive:true});
  window.addEventListener("resize", checkScroll);
  checkScroll();
})();
