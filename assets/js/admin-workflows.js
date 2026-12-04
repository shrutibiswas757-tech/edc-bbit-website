(function () {
  "use strict";
  const backend = window.EDCBackend;
  const requestList = document.getElementById("join-request-list");
  const requestMessage = document.getElementById("join-request-message");
  const calendarForm = document.getElementById("calendar-form");
  if (!backend || !requestList || !calendarForm) return;
  let requests = [];
  let calendarEvents = [];
  const $ = (id) => document.getElementById(id);
  const safe = (value) => String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function message(node, text, type) { node.textContent = text; node.className = `admin-message${type ? ` ${type}` : ""}`; }
  async function loadRequests() {
    requests = await backend.loadJoinRequests(true);
    requestList.innerHTML = requests.length ? requests.map((item) => `<article class="admin-request-card"><div><strong>${safe(item.name)}</strong><span>${safe(item.roll)} · ${safe(item.dept)} · ${safe(item.year)} · ${safe(item.pass_id)}</span></div><span class="admin-status-badge status-${safe(item.status.toLowerCase())}">${safe(item.status)}</span><p>${safe(item.email)} · ${safe(item.phone)}</p><p>${safe(item.reason)}</p><p>${safe(item.idea)}</p><div class="admin-row-actions"><button type="button" data-request="${safe(item.id)}" data-status="Approved" ${item.status === "Approved" ? "disabled" : ""}>Approve</button><button type="button" data-request="${safe(item.id)}" data-status="Rejected" ${item.status === "Rejected" ? "disabled" : ""}>Reject</button></div></article>`).join("") : "<p class='admin-help'>No join requests yet.</p>";
  }
  async function loadMessages() {
    const list = $("contact-message-list"); if (!list || !backend.client) return;
    const { data, error } = await backend.client.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    list.innerHTML = data?.length ? data.map((item) => `<article class="admin-request-card"><strong>${safe(item.subject || "Website inquiry")}</strong><span>${safe(item.name)} · ${safe(item.email)} · ${safe(new Date(item.created_at).toLocaleString())}</span><p>${safe(item.message)}</p><div class="admin-row-actions"><button class="danger" type="button" data-delete-message="${safe(item.id)}">Delete</button></div></article>`).join("") : "<p class='admin-help'>No messages yet.</p>";
  }
  $("contact-message-list")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-delete-message]"); if (!button) return;
    try { const { error } = await backend.client.from("contact_messages").delete().eq("id", button.dataset.deleteMessage); if (error) throw error; await loadMessages(); message($("contact-message-status"), "Message deleted.", "success"); }
    catch (error) { message($("contact-message-status"), error.message, "error"); }
  });
  requestList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-request]"); if (!button) return;
    try { await backend.updateJoinRequestStatus(button.dataset.request, button.dataset.status); await loadRequests(); message(requestMessage, `Request ${button.dataset.status.toLowerCase()}.`, "success"); }
    catch (error) { message(requestMessage, error.message, "error"); }
  });
  function drawCalendar() {
    const list = $("calendar-admin-list");
    list.innerHTML = calendarEvents.length ? calendarEvents.map((event) => `<article class="admin-member-row"><div><strong>${safe(event.title)}</strong><span>${safe(event.startDate)} · ${safe(event.startTime)} · ${safe(event.venue)} · ${event.published === false ? "Unpublished" : "Published"}</span></div><div class="admin-row-actions"><button type="button" data-edit-cal="${safe(event.id)}">Edit</button><button type="button" data-publish-cal="${safe(event.id)}">${event.published === false ? "Publish" : "Unpublish"}</button><button type="button" class="danger" data-delete-cal="${safe(event.id)}">Delete</button></div></article>`).join("") : "<p class='admin-help'>No calendar events yet.</p>";
  }
  async function loadCalendar() {
    try {
      calendarEvents = await backend.loadCalendarEvents(true);
      drawCalendar();
      message($("calendar-message"), "", "");
    } catch (error) {
      calendarEvents = [];
      drawCalendar();
      const missingTable = /calendar_events|schema cache|PGRST205/i.test(`${error.code || ""} ${error.message || ""}`);
      const text = missingTable
        ? "The event calendar table is missing in Supabase. Run supabase/setup.sql in the Supabase SQL Editor, then reload this page."
        : `Calendar events could not be loaded: ${error.message}`;
      message($("calendar-message"), text, "error");
    }
  }
  function clearCalendar() { calendarForm.reset(); $("calendar-edit-id").value = ""; $("calendar-published").checked = true; $("calendar-cancel").hidden = true; }
  calendarForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const editId = $("calendar-edit-id").value;
    const record = { id: editId || `cal-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`, title: $("calendar-title").value.trim(), startDate: $("calendar-start-date").value, startTime: $("calendar-start-time").value, endDate: $("calendar-end-date").value || $("calendar-start-date").value, endTime: $("calendar-end-time").value || "23:59", venue: $("calendar-venue").value.trim(), description: $("calendar-description").value.trim(), category: $("calendar-category").value, published: $("calendar-published").checked };
    calendarEvents = editId ? calendarEvents.map((item) => item.id === editId ? record : item) : [...calendarEvents, record];
    try { await backend.saveCalendarEvents(calendarEvents); drawCalendar(); clearCalendar(); message($("calendar-message"), "Calendar saved and published.", "success"); }
    catch (error) { message($("calendar-message"), error.message, "error"); }
  });
  $("calendar-cancel").addEventListener("click", clearCalendar);
  $("calendar-admin-list").addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit-cal]"), pub = event.target.closest("[data-publish-cal]"), del = event.target.closest("[data-delete-cal]");
    if (edit) { const record = calendarEvents.find((item) => item.id === edit.dataset.editCal); if (!record) return; $("calendar-edit-id").value = record.id; $("calendar-title").value = record.title; $("calendar-start-date").value = record.startDate; $("calendar-start-time").value = record.startTime; $("calendar-end-date").value = record.endDate; $("calendar-end-time").value = record.endTime; $("calendar-venue").value = record.venue; $("calendar-category").value = record.category || "general"; $("calendar-description").value = record.description; $("calendar-published").checked = record.published !== false; $("calendar-cancel").hidden = false; calendarForm.scrollIntoView({ behavior: "smooth" }); return; }
    if (!pub && !del) return;
    const id = (pub || del).dataset[pub ? "publishCal" : "deleteCal"];
    calendarEvents = del ? calendarEvents.filter((item) => item.id !== id) : calendarEvents.map((item) => item.id === id ? { ...item, published: item.published === false } : item);
    try { await backend.saveCalendarEvents(calendarEvents); drawCalendar(); message($("calendar-message"), del ? "Event deleted." : "Publication status updated.", "success"); }
    catch (error) { message($("calendar-message"), error.message, "error"); }
  });
  async function load() {
    const [, requestResult, messagesResult] = await Promise.allSettled([
      loadCalendar(),
      loadRequests(),
      loadMessages()
    ]);
    if (requestResult.status === "rejected") {
      message(requestMessage, `Join requests could not be loaded: ${requestResult.reason.message}`, "error");
    } else {
      requestMessage.textContent = "";
      requestMessage.className = "admin-message";
    }
    if (messagesResult.status === "rejected") {
      message($("contact-message-status"), `Messages could not be loaded: ${messagesResult.reason.message}`, "error");
    }
  }
  if (backend.client) backend.client.auth.onAuthStateChange((_event, session) => { if (session) setTimeout(load, 0); });
  load();
})();
