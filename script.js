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
