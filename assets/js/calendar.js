(function () {
  "use strict";
  const stack = document.getElementById("calendar-stack");
  if (!stack) return;
  const dots = document.getElementById("calendar-dots");
  const categories = document.getElementById("calendar-categories");
  const dialog = document.getElementById("calendar-detail-dialog");
  let events = [];
  let view = "past";
  let busy = false;
  const indexByView = { upcoming: 0, past: 0 };
  const categoryByView = { upcoming: "all", past: "all" };
  const esc = (value) => String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const categoryNames = { competitions: "Competitions & Hackathons", workshops: "Workshops & Masterclasses", outreach: "Outreach & STEM", general: "General" };
  const categoryIcons = { competitions: "🚀", workshops: "✦", outreach: "◎", general: "◇" };
  function startOf(event) { return new Date(`${event.startDate}T${event.startTime || "00:00"}`); }
  function endOf(event) { return new Date(`${event.endDate || event.startDate}T${event.endTime || "23:59"}`); }
  function dateLabel(value) {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
  }
  function eventCategory(event) { return event.category || "general"; }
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
      return [{ id: `history-${event.id}`, title: event.title, startDate, startTime, endDate, endTime: "23:59", venue: event.venue || "BBIT Campus", description: event.description || "Past EDC BBIT event.", category: event.category || "general", published: true }];
    });
  }
  function eventsForView() {
    const now = new Date();
    const published = events.filter((event) => event.published !== false);
    return view === "past"
      ? published.filter((event) => endOf(event) < now).sort((a, b) => endOf(b) - endOf(a))
      : published.filter((event) => endOf(event) >= now).sort((a, b) => startOf(a) - startOf(b));
  }
  function filteredEvents() {
    const visible = eventsForView();
    const category = categoryByView[view];
    return category === "all" ? visible : visible.filter((event) => eventCategory(event) === category);
  }
  function renderCategories() {
    const published = eventsForView();
    const counts = new Map();
    published.forEach((event) => { const key = eventCategory(event); counts.set(key, (counts.get(key) || 0) + 1); });
    if (!published.length) { categories.replaceChildren(); return; }
    categories.innerHTML = `<button type="button" class="calendar-category-card ${categoryByView[view] === "all" ? "is-active" : ""}" data-event-category="all" aria-pressed="${categoryByView[view] === "all"}"><span class="calendar-category-icon" aria-hidden="true">✦</span><span class="calendar-category-name">All Events</span><span class="calendar-category-count">${published.length} events</span></button>` + [...counts.entries()].map(([key, count]) => `<button type="button" class="calendar-category-card ${categoryByView[view] === key ? "is-active" : ""}" data-event-category="${esc(key)}" aria-pressed="${categoryByView[view] === key}"><span class="calendar-category-icon" aria-hidden="true">${categoryIcons[key] || "◇"}</span><span class="calendar-category-name">${esc(categoryNames[key] || key)}</span><span class="calendar-category-count">${count} ${count === 1 ? "event" : "events"}</span></button>`).join("");
  }
  function cardMarkup(event, index, total) {
    const date = dateLabel(event.startDate);
    const time = event.startTime ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(`2000-01-01T${event.startTime}`)) : "";
    const dateLine = time ? `${date} · ${time}` : date;
    return `<article class="calendar-stack-card stack-layer stack-layer-${index}" aria-hidden="${index > 0}"><div class="calendar-stack-content"><h3>${esc(event.title)}</h3><p class="calendar-stack-description">${esc(event.description)}</p><div class="calendar-stack-footer"><span class="calendar-event-date"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg><time datetime="${esc(event.startDate)}">${esc(dateLine)}</time></span>${index === 0 ? `<button type="button" class="calendar-read-more" data-read-event="${esc(event.id)}">Read More <span aria-hidden="true">&gt;</span></button>` : ""}</div></div></article>`;
  }
  function render() {
    const items = filteredEvents();
    if (indexByView[view] >= items.length) indexByView[view] = Math.max(0, items.length - 1);
    renderCategories();
    const currentIndex = indexByView[view];
    if (!items.length) {
      stack.innerHTML = `<div class="calendar-empty">No events yet</div>`;
      document.getElementById("calendar-prev").hidden = true;
      document.getElementById("calendar-next").hidden = true;
      dots.replaceChildren();
      return;
    }
    const count = Math.min(3, items.length);
    stack.innerHTML = Array.from({ length: count }, (_, offset) => cardMarkup(items[(currentIndex + offset) % items.length], offset, items.length)).join("");
    stack.classList.remove("is-next", "is-prev");
    const hasCarousel = items.length > 1;
    document.getElementById("calendar-prev").hidden = !hasCarousel;
    document.getElementById("calendar-next").hidden = !hasCarousel;
    dots.innerHTML = hasCarousel ? items.map((_, index) => `<button type="button" class="calendar-dot ${index === currentIndex ? "is-active" : ""}" data-calendar-dot="${index}" aria-label="Show event ${index + 1}" aria-current="${index === currentIndex ? "true" : "false"}"></button>`).join("") : "";
  }
  function move(direction) {
    const items = filteredEvents();
    if (items.length < 2 || busy) return;
    busy = true;
    stack.classList.toggle("is-next", direction > 0);
    stack.classList.toggle("is-prev", direction < 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      indexByView[view] = (indexByView[view] + direction + items.length) % items.length;
      busy = false;
      render();
    }, reduced ? 0 : 400);
  }
  function openDetails(id) {
    const event = events.find((item) => item.id === id);
    if (!event) return;
    document.getElementById("calendar-detail-date").textContent = `${dateLabel(event.startDate)} · ${event.startTime || "Time TBA"}`;
    document.getElementById("calendar-detail-title").textContent = event.title;
    document.getElementById("calendar-detail-venue").textContent = event.venue || "BBIT Campus";
    document.getElementById("calendar-detail-description").textContent = event.description || "More details will be announced soon.";
    dialog.showModal();
  }
  document.querySelectorAll("[data-calendar-view]").forEach((button) => button.addEventListener("click", () => {
    view = button.dataset.calendarView;
    document.querySelectorAll("[data-calendar-view]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    busy = false;
    render();
  }));
  categories.addEventListener("click", (event) => {
    const button = event.target.closest("[data-event-category]");
    if (!button) return;
    categoryByView[view] = button.dataset.eventCategory;
    indexByView[view] = 0;
    render();
  });
  document.getElementById("calendar-prev").addEventListener("click", () => move(-1));
  document.getElementById("calendar-next").addEventListener("click", () => move(1));
  dots.addEventListener("click", (event) => {
    const button = event.target.closest("[data-calendar-dot]");
    if (button) { indexByView[view] = Number(button.dataset.calendarDot); render(); }
  });
  stack.addEventListener("click", (event) => {
    const button = event.target.closest("[data-read-event]");
    if (button) openDetails(button.dataset.readEvent);
  });
  stack.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); }
  });
  let pointerStartX = null;
  stack.addEventListener("pointerdown", (event) => { pointerStartX = event.clientX; });
  stack.addEventListener("pointerup", (event) => {
    if (pointerStartX === null) return;
    const delta = event.clientX - pointerStartX; pointerStartX = null;
    if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
  });
  stack.addEventListener("pointercancel", () => { pointerStartX = null; });
  document.querySelector(".calendar-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  async function refresh() {
    try {
      const managed = await window.EDCBackend.loadCalendarEvents();
      const historical = seedPreviousEvents();
      const managedIds = new Set(managed.map((event) => event.id));
      events = [...managed, ...historical.filter((event) => !managedIds.has(event.id))];
    } catch (error) { console.warn("Calendar is using its local history:", error); events = seedPreviousEvents(); }
    render();
  }
  render();
  refresh();
  window.setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
