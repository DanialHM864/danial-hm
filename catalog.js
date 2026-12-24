"use strict";
(function () {
  const grid = document.querySelector('[data-catalog="release-grid"]');
  if (!grid) return;
  const escapeHTML = (value = "") => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  const formatDate = (iso) => new Intl.DateTimeFormat("en", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(`${iso}T00:00:00Z`)).toUpperCase();
  fetch("data/releases.json", {cache:"no-store"}).then(r => {if(!r.ok) throw Error(`Catalog ${r.status}`);return r.json();}).then(catalog => {
    const releases = Array.isArray(catalog.releases) ? catalog.releases : [];
    const archive = releases.filter(r => r.slug !== catalog.featuredSlug).sort((a,b) => b.releaseDate.localeCompare(a.releaseDate));
    if (!archive.length) return;
    grid.innerHTML = archive.map(r => `<a class="card" href="releases/${encodeURIComponent(r.slug)}.html"><img class="catalog-cover" src="${escapeHTML(r.cover)}" alt="${escapeHTML(r.title)} cover artwork" width="400" height="400" loading="lazy" decoding="async"><small>${escapeHTML(formatDate(r.releaseDate))} · ${escapeHTML(r.type.toUpperCase())}</small><h3>${escapeHTML(r.title)}</h3><p>${escapeHTML(r.description)}</p><span class="card-link">Open release →</span></a>`).join("");
  }).catch(error => console.warn("Danial HM catalog fallback is active.",error));
})();
