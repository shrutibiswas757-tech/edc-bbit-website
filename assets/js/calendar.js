(function () {
  "use strict";
  const list = document.getElementById("calendar-list");
  if (!list) return;
  let events = [];
  let view = "upcoming";
  const esc = (value) => String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function startOf(event) { return new Date(`${event.startDate}T${event.startTime || "00:00"}`); }
  function endOf(event) { return new Date(`${event.endDate || event.startDate}T${event.endTime || "23:59"}`); }
  function seedPreviousEvents() {
    const months = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", sept: "09", oct: "10", nov: "11", dec: "12" };
    return (window.INITIAL_EDC_DATA?.events || []).flatMap((event) => {
      const raw = String(event.date || "");
      const match = raw.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(?:[–-]\s*(\d{1,2})(?:st|nd|rd|th)?)?\s+([A-Za-z]+)(?:\s*[–-]\s*(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+))?[, ]*(20\d{2})?/i);
      if (!match) return [];
      const year = match[6] || "2025";
      const month = months[match[3].toLowerCase().slice(0, 4)] || months[match[3].toLowerCase().slice(0, 3)];
      const endMonth = match[5] ? (months[match[5].toLowerCase().slice(0, 4)] || months[match[5].toLowerCase().slice(0, 3)]) : month;
      if (!month || !endMonth) return [];
      const startDate = `${year}-${month}-${String(match[1]).padStart(2, "0")}`;
      const endDate = `${year}-${endMonth}-${String(match[4] || match[2] || match[1]).padStart(2, "0")}`;
      const timeMatch = raw.match(/\((\d{1,2}):(\d{2})\s*(AM|PM)/i);
      let startTime = "10:00";
      if (timeMatch) { let hour = Number(timeMatch[1]) % 12; if (timeMatch[3].toUpperCase() === "PM") hour += 12; startTime = `${String(hour).padStart(2, "0")}:${timeMatch[2]}`; }
      return [{ id: `history-${event.id}`, title: event.title, startDate, startTime, endDate, endTime: "23:59", venue: event.venue || "BBIT Campus", description: event.description || "Past EDC BBIT event.", published: true, archived: true }];
    });
  }
  function render() {
    const now = new Date();
    const published = events.filter((event) => event.published !== false);
    const current = published.filter((event) => startOf(event) <= now && endOf(event) >= now).sort((a,b) => startOf(a)-startOf(b));
    const upcoming = published.filter((event) => startOf(event) > now).sort((a,b) => startOf(a)-startOf(b));
    const past = published.filter((event) => endOf(event) < now).sort((a,b) => endOf(b)-endOf(a));
    const spotlight = document.getElementById("calendar-now");
    const featured = current[0] || upcoming[0] || past[0];
    const featuredStatus = current.includes(featured) ? "Ongoing Now" : upcoming.includes(featured) ? "Upcoming" : "Past event";
    spotlight.innerHTML = featured ? `<article class="calendar-feature"><span>${featuredStatus}</span><div><h3>${esc(featured.title)}</h3><p>${esc(featured.startDate)} · ${esc(featured.startTime || "Time TBA")} · ${esc(featured.venue)}</p><p>${esc(featured.description)}</p></div></article>` : `<p class="calendar-empty">No event announcements yet.</p>`;
    const rows = view === "past" ? past : ([...current, ...upcoming].length ? [...current, ...upcoming] : past);
    list.innerHTML = rows.length ? rows.map((event) => `<article class="calendar-card"><time>${esc(event.startDate)}<span>${esc(event.startTime || "Time TBA")}</span></time><div><h3>${esc(event.title)}</h3><p class="calendar-venue">${esc(event.venue)}</p><p>${esc(event.description)}</p></div><span class="calendar-state">${endOf(event) < now ? "Archive" : current.includes(event) ? "Ongoing" : "Upcoming"}</span></article>`).join("") : `<p class="calendar-empty">${view === "past" ? "No past events yet." : "No upcoming events yet."}</p>`;
  }
  document.querySelectorAll("[data-calendar-view]").forEach((button) => button.addEventListener("click", () => {
    view = button.dataset.calendarView;
    document.querySelectorAll("[data-calendar-view]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    render();
  }));
  async function refresh() { try { const managed = await window.EDCBackend.loadCalendarEvents(); const historical = seedPreviousEvents(); const managedIds = new Set(managed.map((event) => event.id)); events = [...managed, ...historical.filter((event) => !managedIds.has(event.id))]; render(); } catch (error) { console.warn("Calendar is using its local history:", error); events = seedPreviousEvents(); render(); } }
  refresh();
  window.setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
