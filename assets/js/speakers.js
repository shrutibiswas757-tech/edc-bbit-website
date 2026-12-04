(function () {
  "use strict";
  const grid = document.getElementById("speaker-grid");
  const search = document.getElementById("speaker-search");
  const imageByName = {};
  const data = window.INITIAL_EDC_DATA || {};
  const records = [];
  function yearFrom(event) { const years = String(event.date || "").match(/20\d{2}/g); return years ? years[years.length - 1] : "Year not listed"; }
  (data.events || []).forEach((event) => {
    const year = yearFrom(event);
    const people = [];
    if (event.speaker) people.push(event.speaker);
    if (Array.isArray(event.speakers)) people.push(...event.speakers);
    people.forEach((person) => {
      if (!person || !person.name) return;
      records.push({ name: person.name, role: person.role || person.credentials || "Guest speaker", event: event.title, year, photo: person.photo || person.image || imageByName[person.name] || "" });
    });
  });
  const unique = [...new Map(records.map((person) => [`${person.name}|${person.event}|${person.role}`, person])).values()];
  function esc(value) { return String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function render() {
    const query = search.value.trim().toLowerCase();
    const found = unique.filter((person) => `${person.name} ${person.role} ${person.event} ${person.year}`.toLowerCase().includes(query));
    document.getElementById("speaker-count").textContent = `${found.length} ${found.length === 1 ? "profile" : "profiles"}`;
    grid.innerHTML = found.length ? found.map((person) => `<article class="speaker-card">${person.photo ? `<img src="${esc(person.photo)}" alt="Portrait of ${esc(person.name)}" loading="lazy">` : `<div class="speaker-avatar" aria-hidden="true">${esc(person.name.trim().split(/\s+/).slice(0,2).map((part) => part[0]).join("").toUpperCase())}</div>`}<div class="speaker-card-copy"><span class="speaker-year">${esc(person.year)}</span><h2>${esc(person.name)}</h2><p class="speaker-role">${esc(person.role)}</p><p class="speaker-event">${esc(person.event)}</p></div></article>`).join("") : "<p class='speaker-empty'>No speakers match that search.</p>";
  }
  search.addEventListener("input", render);
  render();
  window.EDCBackend.loadContent().then((content) => { if (Array.isArray(content.events)) { window.INITIAL_EDC_DATA.events = content.events; records.length = 0; content.events.forEach((event) => { const year = yearFrom(event); const people = [...(event.speaker ? [event.speaker] : []), ...(event.speakers || [])]; people.forEach((person) => person?.name && records.push({ name: person.name, role: person.role || person.credentials || "Guest speaker", event: event.title, year, photo: person.photo || person.image || imageByName[person.name] || "" })); }); unique.splice(0, unique.length, ...new Map(records.map((p) => [`${p.name}|${p.event}|${p.role}`, p])).values()); render(); } }).catch(() => {});
})();
