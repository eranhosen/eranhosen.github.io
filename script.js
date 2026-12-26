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

// Light mode is the default. Remember an explicit theme choice across pages.
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;
let savedTheme = null;
try { savedTheme = localStorage.getItem("eran-portfolio-theme"); } catch (_) {}
if (savedTheme === "dark") root.setAttribute("data-theme", "dark");

function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = root.getAttribute("data-theme") === "dark";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.innerHTML = isDark
    ? '<span class="theme-icon" aria-hidden="true">☀</span><span class="theme-label">Light mode</span>'
    : '<span class="theme-icon" aria-hidden="true">☾</span><span class="theme-label">Dark mode</span>';
}
updateThemeButton();
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") !== "dark";
    if (isDark) root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    try { localStorage.setItem("eran-portfolio-theme", isDark ? "dark" : "light"); } catch (_) {}
    updateThemeButton();
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
