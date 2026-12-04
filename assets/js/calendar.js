(function () {
  "use strict";
  const list = document.getElementById("calendar-list");
  if (!list) return;
  let events = [];
  let view = "upcoming";
  const esc = (value) => String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function startOf(event) { return new Date(`${event.startDate}T${event.startTime || "00:00"}`); }
  function endOf(event) { return new Date(`${event.endDate || event.startDate}T${event.endTime || "23:59"}`); }
  function render() {
    const now = new Date();
    const published = events.filter((event) => event.published !== false);
    const current = published.filter((event) => startOf(event) <= now && endOf(event) >= now).sort((a,b) => startOf(a)-startOf(b));
    const upcoming = published.filter((event) => startOf(event) > now).sort((a,b) => startOf(a)-startOf(b));
    const past = published.filter((event) => endOf(event) < now).sort((a,b) => endOf(b)-endOf(a));
    const spotlight = document.getElementById("calendar-now");
    const featured = current[0] || upcoming[0];
    spotlight.innerHTML = featured ? `<article class="calendar-feature"><span>${current.length ? "Ongoing Now" : "Upcoming"}</span><div><h3>${esc(featured.title)}</h3><p>${esc(featured.startDate)} · ${esc(featured.startTime || "Time TBA")} · ${esc(featured.venue)}</p><p>${esc(featured.description)}</p></div></article>` : `<p class="calendar-empty">No upcoming events have been announced.</p>`;
    const rows = view === "past" ? past : [...current, ...upcoming];
    list.innerHTML = rows.length ? rows.map((event) => `<article class="calendar-card"><time>${esc(event.startDate)}<span>${esc(event.startTime || "Time TBA")}</span></time><div><h3>${esc(event.title)}</h3><p class="calendar-venue">${esc(event.venue)}</p><p>${esc(event.description)}</p></div><span class="calendar-state">${endOf(event) < now ? "Archive" : current.includes(event) ? "Ongoing" : "Upcoming"}</span></article>`).join("") : `<p class="calendar-empty">${view === "past" ? "No past events yet." : "No upcoming events yet."}</p>`;
  }
  document.querySelectorAll("[data-calendar-view]").forEach((button) => button.addEventListener("click", () => {
    view = button.dataset.calendarView;
    document.querySelectorAll("[data-calendar-view]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    render();
  }));
  async function refresh() { try { events = await window.EDCBackend.loadCalendarEvents(); render(); } catch (error) { console.warn("Calendar is using its empty state:", error); render(); } }
  refresh();
  window.setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
