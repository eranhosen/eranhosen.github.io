/* First-visit welcome notice: once per browser tab session, auto-dismiss after 8 seconds. */
(function(){
  const overlay=document.getElementById("welcomeOverlay");
  if(!overlay) return;
  let alreadyShown=false;
  try{alreadyShown=sessionStorage.getItem("eran-welcome-shown")==="1";}catch(e){}
  if(alreadyShown) return;
  try{sessionStorage.setItem("eran-welcome-shown","1");}catch(e){}
  const closeButton=document.getElementById("welcomeClose");
  let timer;
  const close=()=>{overlay.classList.remove("is-visible");overlay.setAttribute("aria-hidden","true");if(timer) clearTimeout(timer);document.removeEventListener("keydown",onKeydown);};
  const onKeydown=(event)=>{if(event.key==="Escape") close();};
  closeButton.addEventListener("click",close);
  overlay.addEventListener("click",(event)=>{if(event.target===overlay) close();});
  document.addEventListener("keydown",onKeydown);
  requestAnimationFrame(()=>{overlay.classList.add("is-visible");overlay.setAttribute("aria-hidden","false");});
  timer=setTimeout(close,8000);
})();

// Back-to-top button with a progress border that wraps the arrow itself.
(() => {
  const button = document.querySelector(".footer-back-top");
  if (!button) return;
  let scheduled = false;
  let lastScrollY = window.scrollY;
  function updateBackToTop() {
    scheduled = false;
    const root = document.documentElement;
    const currentScrollY = window.scrollY;
    const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, currentScrollY / maxScroll));
    button.style.setProperty("--scroll-progress", String(progress));
    const visible = currentScrollY > 280;
    button.classList.toggle("is-visible", visible);
    button.classList.toggle("is-scrolling-down", visible && currentScrollY > lastScrollY + 1);
    button.setAttribute("aria-hidden", String(!visible));
    button.tabIndex = visible ? 0 : -1;
    button.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    lastScrollY = currentScrollY;
  }
  function scheduleUpdate() {
    if (!scheduled) { scheduled = true; window.requestAnimationFrame(updateBackToTop); }
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  button.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  updateBackToTop();
})();

const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    siteNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }));
}

// Light mode is the default; remember the visitor's choice across pages.
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;
const themeKey = "eran-portfolio-theme";
let savedTheme = "light";
try { savedTheme = localStorage.getItem(themeKey) || "light"; } catch (_) {}
root.setAttribute("data-theme", savedTheme === "dark" ? "dark" : "light");
function updateThemeButton() {
  if (!themeToggle) return;
  const dark = root.getAttribute("data-theme") === "dark";
  themeToggle.innerHTML = '<span class="theme-icon" aria-hidden="true">' + (dark ? '☾' : '☀') + '</span>';
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
}
updateThemeButton();
if (themeToggle) themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem(themeKey, next); } catch (_) {}
  updateThemeButton();
});
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// On the homepage, the hero portrait flies into the circular header avatar
// only when it reaches the sticky header. Inner pages show the avatar directly.
(() => {
  const header = document.querySelector(".site-header");
  const brand = header && header.querySelector(".brand");
  const brandPhoto = header && header.querySelector(".brand-portrait");
  const heroPhoto = document.querySelector(".hero-portrait");
  if (!header || !brand || !brandPhoto) return;
  if (!heroPhoto) {
    header.classList.add("logo-photo-active");
    return;
  }
  let active = false;
  let busy = false;
  let frame = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animatePortrait(show) {
    if (busy || show === active) return;
    const source = show ? heroPhoto : brandPhoto;
    const target = show ? brand : heroPhoto;
    const a = source.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const visible = a.width > 0 && a.height > 0 && a.bottom > 0 && a.top < window.innerHeight;
    if (reduceMotion || !visible || !b.width || !b.height) {
      active = show;
      header.classList.toggle("logo-photo-active", active);
      return;
    }
    busy = true;
    const avatar = document.createElement("img");
    avatar.src = heroPhoto.currentSrc || heroPhoto.src;
    avatar.alt = "";
    avatar.setAttribute("aria-hidden", "true");
    const startX = a.left;
    const startY = a.top;
    const scale = b.width / a.width;
    Object.assign(avatar.style, {
      position: "fixed", left: startX + "px", top: startY + "px",
      width: a.width + "px", height: a.height + "px", maxWidth: "none",
      maxHeight: "none", minWidth: "0", minHeight: "0", display: "block",
      margin: "0", padding: "0", boxSizing: "border-box", objectFit: "cover",
      objectPosition: "center 16%", borderRadius: "22px", zIndex: "2000",
      pointerEvents: "none", transformOrigin: "top left", transform: "translate(0,0) scale(1)",
      transition: "transform .38s cubic-bezier(.2,.8,.2,1), border-radius .38s ease, box-shadow .38s ease",
      opacity: "0.2",
      boxShadow: "0 8px 30px rgba(0,0,0,.25)"
    });
    avatar.style.setProperty("opacity", "0.2", "important");
    document.body.appendChild(avatar);
    if (show) header.classList.add("logo-photo-active");
    else header.classList.remove("logo-photo-active");
    avatar.getBoundingClientRect();
    requestAnimationFrame(() => {
      const dx = b.left - startX;
      const dy = b.top - startY;
      avatar.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      avatar.style.borderRadius = "50%";
    });
    window.setTimeout(() => {
      avatar.remove();
      active = show;
      header.classList.toggle("logo-photo-active", active);
      busy = false;
      checkScroll();
    }, 430);
  }
  function checkScroll() {
    frame = 0;
    if (busy) return;
    const rect = heroPhoto.getBoundingClientRect();
    const threshold = header.getBoundingClientRect().height + 12;
    const shouldShow = rect.top < threshold;
    if (shouldShow !== active) animatePortrait(shouldShow);
  }
  function onScroll() {
    if (!frame) frame = requestAnimationFrame(checkScroll);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  checkScroll();
})();


// Typewriter rotation for the homepage research-interest line
(() => {
  const target = document.querySelector('.hero-interest-typewriter');
  if (!target) return;
  const interests = [
    'Antimicrobial Resistance Research',
    'Antimicrobial Peptide Design',
    'Biomedical Research for Better Healthcare',
    'Computational Drug Discovery'
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) { target.textContent = interests[0]; return; }
  let item = 0, position = interests[0].length, deleting = true;
  target.textContent = interests[0];
  const type = () => {
    const word = interests[item];
    if (!deleting) {
      position++;
      target.textContent = word.slice(0, position);
      if (position >= word.length) {
        deleting = true;
        window.setTimeout(type, 1450);
        return;
      }
      window.setTimeout(type, 72);
    } else {
      position--;
      target.textContent = word.slice(0, position);
      if (position <= 0) {
        deleting = false;
        item = (item + 1) % interests.length;
        window.setTimeout(type, 280);
        return;
      }
      window.setTimeout(type, 34);
    }
  };
  window.setTimeout(type, 1500);
})();


// Web3Forms contact form submission
(() => {
  const form = document.getElementById("contactMessageForm");
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector(".contact-form-status");
  if (!button || !status) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const originalText = button.innerHTML;
    button.disabled = true;
    button.textContent = "Sending...";
    status.hidden = false;
    status.textContent = "Sending your message...";
    status.dataset.state = "sending";
    try {
      const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Message could not be sent. Please try again.");
      form.reset();
      status.textContent = "Your message has been sent successfully. Thank you for getting in touch.";
      status.dataset.state = "success";
      window.clearTimeout(form._successMessageTimer);
      form._successMessageTimer = window.setTimeout(() => {
        status.textContent = "";
        status.hidden = true;
        delete status.dataset.state;
      }, 15000);
    } catch (error) {
      status.textContent = error.message || "Something went wrong. Please try again later.";
      status.dataset.state = "error";
    } finally {
      button.disabled = false;
      button.innerHTML = originalText;
    }
  });
})();


// Floating CV control: tap to reveal actions on touch devices
document.querySelectorAll('.floating-cv-widget').forEach(widget=>{
  const trigger=widget.querySelector('.floating-cv-trigger');
  if(!trigger) return;
  trigger.addEventListener('click',()=>{
    const open=widget.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded',String(open));
  });
  document.addEventListener('click',event=>{
    if(!widget.contains(event.target)){widget.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){widget.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');}
  });
});
