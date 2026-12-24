"use strict";

const GA_ID = window.DANIAL_GA_ID || "G-W52V4DZGMG";
const CONSENT_KEY = "danial_hm_analytics_consent";

// Shared runtime normalization for every page, including legacy release pages.
document.body.classList.add("v3");
const themeMeta = document.querySelector('meta[name="theme-color"]');
if (themeMeta) themeMeta.setAttribute("content", "#393a42");
document.documentElement.style.colorScheme = "dark";

const menuButton = document.querySelector("#menuButton");
const navigation = document.querySelector("#navigation");
const header = document.querySelector("#siteHeader");
const currentYear = document.querySelector("#currentYear");
const cookieBanner = document.querySelector("#cookieBanner");
const acceptAnalytics = document.querySelector("#acceptAnalytics");
const declineAnalytics = document.querySelector("#declineAnalytics");
const privacySettings = document.querySelector("#privacySettings");

// Keep Support visible site-wide without having to edit every page by hand.
const isReleasePage = window.location.pathname.includes("/releases/");
const supportHref = isReleasePage ? "../support.html" : "support.html";
if (navigation && !navigation.querySelector('a[href$="support.html"]')) {
  const supportLink = document.createElement("a");
  supportLink.href = supportHref;
  supportLink.textContent = "Support";
  supportLink.className = "support-nav-link";
  navigation.appendChild(supportLink);
}

document.querySelectorAll(".footer-nav").forEach((footerNav) => {
  if (!footerNav.querySelector('a[href$="support.html"]')) {
    const supportLink = document.createElement("a");
    supportLink.href = supportHref;
    supportLink.textContent = "Support";
    const privacyLink = footerNav.querySelector('a[href$="privacy.html"]');
    if (privacyLink) footerNav.insertBefore(supportLink, privacyLink);
    else footerNav.appendChild(supportLink);
  }
});

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.classList.remove("active");
  navigation.classList.remove("open");
  document.body.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuButton.classList.toggle("active", open);
    navigation.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  });
  navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  const currentPath = window.location.pathname.replace(/\/$/, "");
  navigation.querySelectorAll("a").forEach((link) => {
    try {
      const linkPath = new URL(link.href, window.location.href).pathname.replace(/\/$/, "");
      const onRelease = currentPath.includes("/releases/") && linkPath.endsWith("/music.html");
      if (linkPath === currentPath || onRelease) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    } catch {}
  });
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && cookieBanner && !cookieBanner.hidden) {
    const controls = [...cookieBanner.querySelectorAll("button, a[href]")];
    if (controls.length && event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
    else if (controls.length && !event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
  }
  if (event.key === "Escape") {
    closeMenu();
    if (cookieBanner && !cookieBanner.hidden) closeCookieBanner();
  }
});

window.addEventListener("scroll", () => {
  if (header) header.classList.toggle("scrolled", window.scrollY > 20);
}, { passive: true });
window.addEventListener("resize", () => {
  if (window.innerWidth > 950) closeMenu();
});
if (currentYear) currentYear.textContent = new Date().getFullYear();

// Decorative images should never block layout; meaningful images retain authored alt text.
document.querySelectorAll("img").forEach((img) => {
  if (!img.hasAttribute("loading") && !img.closest(".hero-art")) img.loading = "lazy";
  if (!img.hasAttribute("decoding")) img.decoding = "async";
});

const revealItems = document.querySelectorAll(
  ".section-heading,.card,.release-layout,.about-layout,.press-feature,.contact-panel,.hero-content,.hero-art,.press-archive-card,.epk-panel,.copy-panel,.quote-card,.featured-review"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion) {
  revealItems.forEach((item) => item.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -50px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const glow = document.querySelector(".cursor-glow");
if (glow && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
  window.addEventListener("mousemove", (event) => {
    glow.style.opacity = ".95";
    glow.style.left = event.clientX + "px";
    glow.style.top = event.clientY + "px";
  }, { passive: true });
  window.addEventListener("mouseleave", () => (glow.style.opacity = "0"));
}

let analyticsLoaded = false;
function loadAnalytics() {
  if (analyticsLoaded || !GA_ID || typeof window.gtag !== "function") return;
  analyticsLoaded = true;
  window.gtag("consent", "update", {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
  document.head.appendChild(script);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
}
let previousFocus = null;
function openCookieBanner() {
  if (!cookieBanner) return;
  cookieBanner.hidden = false;
  document.body.classList.add("cookie-open");
  previousFocus = document.activeElement;
  const firstControl = cookieBanner.querySelector("button,a");
  if (firstControl) firstControl.focus();
}
function closeCookieBanner() {
  if (!cookieBanner) return;
  cookieBanner.hidden = true;
  document.body.classList.remove("cookie-open");
  if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
}
function setConsent(value) {
  try { localStorage.setItem(CONSENT_KEY, value); } catch {}
  if (value === "granted") loadAnalytics();
  else if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage:"denied", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied" });
  closeCookieBanner();
}
let savedConsent;
try { savedConsent = localStorage.getItem(CONSENT_KEY); } catch {}
if (savedConsent === "granted") loadAnalytics();
else if (savedConsent !== "denied") window.setTimeout(openCookieBanner, 450);
if (acceptAnalytics) acceptAnalytics.addEventListener("click", () => setConsent("granted"));
if (declineAnalytics) declineAnalytics.addEventListener("click", () => setConsent("denied"));
if (privacySettings) privacySettings.addEventListener("click", openCookieBanner);

const filterButtons = document.querySelectorAll(".filter-button");
const pressCards = document.querySelectorAll(".press-archive-card");
const pressEmpty = document.querySelector("#pressEmpty");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    let visible = 0;
    pressCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.year === filter || card.dataset.country === filter || card.dataset.release === filter;
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    if (pressEmpty) pressEmpty.hidden = visible !== 0;
  });
});

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget || "");
    if (!target) return;
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      button.textContent = "Copied";
      button.classList.add("copied");
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      selection.removeAllRanges(); selection.addRange(range);
      button.textContent = "Select text";
    }
    window.setTimeout(() => { button.textContent = original; button.classList.remove("copied"); }, 1800);
  });
});


// Release status changes by Vienna calendar date; links remain the verified HyperFollow URL.
// A future streaming URL is never guessed. The scheduled date is the source of display state.
(function () {
  const targets = [...document.querySelectorAll('[data-release-status], [data-release-cta]')];
  if (!targets.length) return;
  const prefix = window.location.pathname.includes('/releases/') ? '../' : './';
  const dateParts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part = key => dateParts.find(p=>p.type===key).value;
  const today = `${part('year')}-${part('month')}-${part('day')}`;
  const readable = iso => new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(`${iso}T00:00:00Z`));
  fetch(prefix+'data/releases.json', {cache:'no-store'}).then(response => {if(!response.ok) throw Error('Catalog unavailable');return response.json();}).then(data => {
    for (const target of targets) {
      const slug = target.dataset.releaseStatus || target.dataset.releaseCta;
      const release = data.releases.find(item=>item.slug===slug);
      if(!release) continue;
      const launched = today >= release.releaseDate;
      const preorder = release.preorderDate && today >= release.preorderDate;
      if(target.hasAttribute('data-release-status')) target.textContent = `${launched?'Release date':preorder?'Pre-order period · release':'Upcoming'} · ${readable(release.releaseDate)}`;
      if(target.hasAttribute('data-release-cta')) target.textContent = launched ? 'Find listening links' : 'Pre-save on Spotify';
    }
  }).catch(()=>{});
})();
