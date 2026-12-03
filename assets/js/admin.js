(function () {
  "use strict";

  const backend = window.EDCBackend;
  const loginPanel = document.getElementById("admin-login");
  const dashboard = document.getElementById("admin-dashboard");
  const loginForm = document.getElementById("admin-login-form");
  const loginButton = loginForm.querySelector('button[type="submit"]');
  const loginMessage = document.getElementById("login-message");
  const configNotice = document.getElementById("config-notice");
  const memberForm = document.getElementById("member-form");
  const memberList = document.getElementById("member-list");
  const formerMemberList = document.getElementById("former-member-list");
  const membersMessage = document.getElementById("members-message");
  const memberSaveButton = document.getElementById("save-members");
  const cancelMemberEdit = document.getElementById("cancel-member-edit");
  const eventForm = document.getElementById("event-form");
  const eventList = document.getElementById("event-list");
  const eventsMessage = document.getElementById("events-message");
  const eventsSaveMessage = document.getElementById("events-save-message");
  const eventsSaveButton = document.getElementById("save-events");
  const cancelEventEdit = document.getElementById("cancel-event-edit");
  const tabs = document.querySelectorAll(".admin-tab");
  const contentForms = document.querySelectorAll(".admin-editor");
  const homepageDefaults = {
    heroLabel: "From Job Seekers to Job Creators",
    heroTitle: "Turn bold ideas into real impact.",
    heroDescription: "EDC BBIT helps students explore entrepreneurship, develop ideas, and build the skills and connections to bring new ventures to life.",
    heroHighlights: ["Startup mentoring", "Hackathons", "Student innovation"],
    aboutTitle: "Nurturing Tomorrow's Visionary Founders",
    aboutDescription: "The Entrepreneurship Development Cell (EDC) at Budge Budge Institute of Technology (BBIT) is an institutional initiative dedicated to cultivating an entrepreneurial mindset among students."
  };

  let members = [];
  let events = [];
  let loggedInUser = null;
  let loadedContent = {};

  function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `admin-message${type ? ` ${type}` : ""}`;
  }

  function showLogin() {
    loginPanel.hidden = false;
    dashboard.hidden = true;
  }

  function showDashboard(user) {
    loggedInUser = user;
    loginPanel.hidden = true;
    dashboard.hidden = false;
    document.getElementById("signed-in-as").textContent = user.email || "Administrator";
  }

  function isAdmin(user) {
    return user && user.app_metadata && user.app_metadata.role === "admin";
  }

  function safeJson(value) {
    return JSON.stringify(value, null, 2);
  }

  function setEditorValue(key, value) {
    const textarea = document.getElementById(`editor-${key}`);
    if (textarea) textarea.value = safeJson(value);
  }

  function displayMembers() {
    memberList.replaceChildren();

    const currentMembers = members.filter((member) => !isFormerMember(member));
    if (currentMembers.length === 0) {
      const empty = document.createElement("p");
      empty.className = "admin-help";
      empty.textContent = "No members in the roster yet.";
      memberList.appendChild(empty);
      return;
    }

    currentMembers.forEach((member) => memberList.appendChild(createMemberRow(member, false)));
  }

  function displayFormerMembers() {
    formerMemberList.replaceChildren();
    const formerMembers = members.filter(isFormerMember);

    if (formerMembers.length === 0) {
      const empty = document.createElement("p");
      empty.className = "admin-help";
      empty.textContent = "No former core members have been added yet.";
      formerMemberList.appendChild(empty);
      return;
    }

    formerMembers.forEach((member) => formerMemberList.appendChild(createMemberRow(member, true)));
  }

  function displayEvents() {
    eventList.replaceChildren();
    if (events.length === 0) {
      const empty = document.createElement("p");
      empty.className = "admin-help";
      empty.textContent = "No events have been added yet.";
      eventList.appendChild(empty);
      return;
    }

    events.forEach((event) => {
      const row = document.createElement("div");
      row.className = "admin-member-row";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      const meta = document.createElement("span");
      title.textContent = event.title;
      meta.textContent = `${event.date} · ${event.venue}`;
      details.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "admin-row-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => beginEventEdit(event.id));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "danger";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        events = events.filter((item) => item.id !== event.id);
        displayEvents();
        showMessage(eventsMessage, "Event removed from this draft. Save events to publish the change.", "");
      });
      actions.append(edit, remove);
      row.append(details, actions);
      eventList.appendChild(row);
    });
  }

  function eventField(id) {
    return document.getElementById(`event-${id}`);
  }

  function eventFromForm() {
    const editId = eventField("edit-id").value;
    const existing = events.find((item) => item.id === editId);
    const title = eventField("title").value.trim();
    const coverImage = eventField("cover-image").value.trim();
    const gallery = eventField("gallery").value.split(/\r?\n/).map((image) => image.trim()).filter(Boolean);
    const category = eventField("category").value;
    const categoryLabels = {
      competitions: "Competitions & Hackathons",
      workshops: "Workshops & Masterclasses",
      outreach: "Outreach & STEM"
    };
    const links = { ...(existing?.links || {}) };

    validateWebUrl(coverImage, "Cover image URL", true);
    gallery.forEach((image, index) => validateWebUrl(image, `Gallery image URL ${index + 1}`, true));

    [
      ["attendance", "attendance-url"],
      ["media", "media-url"],
      ["feedback", "feedback-url"]
    ].forEach(([key, field]) => {
      const value = eventField(field).value.trim();
      validateWebUrl(value, `${key} URL`);
      if (value) links[key] = value;
      else delete links[key];
    });

    const id = editId || createEventId(title);
    const event = {
      ...(existing || {}),
      id,
      title,
      badge: eventField("badge").value.trim() || "Official Event",
      status: eventField("status").value.trim() || "Upcoming Event",
      date: eventField("date").value.trim(),
      venue: eventField("venue").value.trim(),
      category,
      categoryLabel: categoryLabels[category],
      coverImage,
      gallery: gallery.length ? gallery : [coverImage],
      description: eventField("description").value.trim(),
      stats: eventField("stats").value.trim(),
      highlights: eventField("highlights").value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
      links
    };

    const speakerName = eventField("speaker-name").value.trim();
    if (speakerName) {
      event.speaker = {
        name: speakerName,
        role: eventField("speaker-role").value.trim(),
        credentials: eventField("speaker-credentials").value.trim()
      };
    } else {
      delete event.speaker;
    }

    return event;
  }

  function createEventId(title) {
    const base = `event-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "new"}`;
    let id = base;
    let suffix = 2;
    while (events.some((event) => event.id === id)) id = `${base}-${suffix++}`;
    return id;
  }

  function resetEventForm() {
    eventForm.reset();
    eventField("edit-id").value = "";
    eventForm.querySelector('button[type="submit"]').textContent = "Add event";
    cancelEventEdit.hidden = true;
  }

  function beginEventEdit(id) {
    const event = events.find((item) => item.id === id);
    if (!event) return;

    eventField("edit-id").value = event.id;
    eventField("title").value = event.title || "";
    eventField("badge").value = event.badge || "";
    eventField("status").value = event.status || "";
    eventField("date").value = event.date || "";
    eventField("venue").value = event.venue || "";
    eventField("category").value = event.category || "competitions";
    eventField("cover-image").value = event.coverImage || "";
    eventField("stats").value = event.stats || "";
    eventField("description").value = event.description || "";
    eventField("gallery").value = (event.gallery || []).join("\n");
    eventField("highlights").value = (event.highlights || []).join("\n");
    eventField("attendance-url").value = event.links?.attendance || "";
    eventField("media-url").value = event.links?.media || "";
    eventField("feedback-url").value = event.links?.feedback || "";
    eventField("speaker-name").value = event.speaker?.name || "";
    eventField("speaker-role").value = event.speaker?.role || "";
    eventField("speaker-credentials").value = event.speaker?.credentials || "";
    eventForm.querySelector('button[type="submit"]').textContent = "Update event";
    cancelEventEdit.hidden = false;
    eventForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function createMemberRow(member, former) {
    const row = document.createElement("div");
    row.className = "admin-member-row";
    const details = document.createElement("div");
    const name = document.createElement("strong");
    const role = document.createElement("span");
    name.textContent = member.name;
    role.textContent = `${member.role || member.designation || "Member"}${member.year ? ` · ${member.year}` : ""}${former && member.formerMemberSince ? ` · Former since ${member.formerMemberSince}` : ""}`;
    details.append(name, role);

    const actions = document.createElement("div");
    actions.className = "admin-row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => beginEdit(member.id));
    actions.appendChild(edit);

    if (former) {
      const restore = document.createElement("button");
      restore.type = "button";
      restore.textContent = "Return to current";
      restore.addEventListener("click", () => restoreFormerMember(member.id));
      actions.appendChild(restore);
    } else if (isPermanentMember(member)) {
      const archive = document.createElement("button");
      archive.type = "button";
      archive.textContent = "Move to former";
      archive.addEventListener("click", () => archiveMember(member.id));
      actions.appendChild(archive);
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      members = members.filter((item) => item.id !== member.id);
      displayMembers();
      displayFormerMembers();
      showMessage(membersMessage, "Roster changed. Save the roster to publish these changes.", "");
    });
    actions.appendChild(remove);
    row.append(details, actions);
    return row;
  }

  function isFormerMember(member) {
    return member.status === "former" ||
      (typeof member.category === "string" && /\bformer\b/i.test(member.category));
  }

  function isPermanentMember(member) {
    const roleText = `${member.role || ""} ${member.designation || ""} ${member.category || ""}`;
    return /\b(core|permanent|lead developer)\b/i.test(roleText);
  }

  function archiveMember(id) {
    const member = members.find((item) => item.id === id);
    if (!member || !isPermanentMember(member)) return;
    if (!window.confirm(`Move ${member.name} to Former Members? Confirm they have passed out before continuing.`)) return;

    member.status = "former";
    member.category = `${member.category || "core"} former`.trim();
    member.formerMemberSince = new Date().getFullYear();
    member.formerPreviousBadge = member.badge || null;
    member.badge = member.name === "Shruti Biswas" ? "Former Lead Developer" : "Former Core Member";
    displayMembers();
    displayFormerMembers();
    showMessage(membersMessage, "Member moved to Former Members. Save the roster to publish this change.", "");
  }

  function restoreFormerMember(id) {
    const member = members.find((item) => item.id === id);
    if (!member || !isFormerMember(member)) return;

    member.status = "current";
    member.category = (member.category || "").replace(/\bformer\b/ig, "").replace(/\s+/g, " ").trim();
    delete member.formerMemberSince;
    if (member.formerPreviousBadge) member.badge = member.formerPreviousBadge;
    else delete member.badge;
    delete member.formerPreviousBadge;
    displayMembers();
    displayFormerMembers();
    showMessage(membersMessage, "Member returned to the current roster. Save the roster to publish this change.", "");
  }

  function resetMemberForm() {
    memberForm.reset();
    document.getElementById("member-edit-id").value = "";
    memberForm.querySelector('button[type="submit"]').textContent = "Add member";
    cancelMemberEdit.hidden = true;
  }

  function beginEdit(id) {
    const member = members.find((item) => item.id === id);
    if (!member) return;

    document.getElementById("member-edit-id").value = member.id;
    document.getElementById("member-name").value = member.name || "";
    document.getElementById("member-role").value = member.role || member.designation || "";
    document.getElementById("member-department").value = member.department || "";
    document.getElementById("member-year").value = member.year || "";
    document.getElementById("member-category").value = member.category || "";
    document.getElementById("member-photo").value = member.photo || "";
    document.getElementById("member-linkedin").value = member.linkedin || "";
    document.getElementById("member-github").value = member.github || "";
    document.getElementById("member-skills").value = (member.skills || []).join(", ");
    document.getElementById("member-contact").value = member.contact || "";
    document.getElementById("member-bio").value = member.bio || "";
    memberForm.querySelector('button[type="submit"]').textContent = "Update member";
    cancelMemberEdit.hidden = false;
    memberForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function memberFromForm() {
    const name = document.getElementById("member-name").value.trim();
    const role = document.getElementById("member-role").value.trim();
    const editId = document.getElementById("member-edit-id").value;
    const photo = document.getElementById("member-photo").value.trim();
    const linkedin = document.getElementById("member-linkedin").value.trim();
    const github = document.getElementById("member-github").value.trim();

    validateWebUrl(photo, "Photo URL", true);
    validateWebUrl(linkedin, "LinkedIn URL");
    validateWebUrl(github, "GitHub URL");

    const existingMember = members.find((item) => item.id === editId);
    const member = {
      ...(existingMember || {}),
      id: editId || `member-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`,
      name,
      role,
      designation: role,
      department: document.getElementById("member-department").value.trim() || "Engineering (BBIT)",
      year: document.getElementById("member-year").value.trim(),
      category: document.getElementById("member-category").value.trim() || "core",
      photo,
      linkedin,
      github,
      skills: document.getElementById("member-skills").value.split(",").map((skill) => skill.trim()).filter(Boolean),
      contact: document.getElementById("member-contact").value.trim(),
      bio: document.getElementById("member-bio").value.trim()
    };

    return member;
  }

  function validateWebUrl(value, label, allowRelative) {
    if (!value) return;
    if (allowRelative && /^(\/|\.\/|assets\/)/i.test(value) && !value.startsWith("//")) return;

    let url;
    try {
      url = new URL(value);
    } catch {
      throw new Error(`${label} must be a valid HTTP or HTTPS URL.`);
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(`${label} must use HTTP or HTTPS.`);
    }
  }

  async function loadStaticMembers() {
    const response = await fetch("index.html");
    if (!response.ok) throw new Error(`Could not load the current team roster (${response.status}).`);

    const markup = await response.text();
    const page = new DOMParser().parseFromString(markup, "text/html");
    const cards = page.querySelectorAll("#team-grid .team-card");

    return Array.from(cards).map((card, index) => {
      const name = card.querySelector(".member-name")?.textContent.trim();
      if (!name) return null;

      const role = card.querySelector(".member-role")?.textContent.trim() || "Member";
      const departmentText = card.querySelector(".member-dept")?.textContent.trim() || "Engineering (BBIT)";
      const year = departmentText.match(/(4th|3rd|2nd)\s*Year/i)?.[0] || "Core Team";
      const photo = card.querySelector(".member-avatar img")?.getAttribute("src") || "";
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

      return {
        id: `index-member-${index + 1}-${id}`,
        name,
        role,
        designation: role,
        department: departmentText.replace(/•.*$/, "").trim(),
        year,
        category: /\b(core|lead developer)\b/i.test(role)
          ? `core permanent ${year.toLowerCase()}`
          : "volunteer",
        bio: card.querySelector(".member-bio")?.textContent.trim() || "",
        skills: Array.from(card.querySelectorAll(".skill-tag")).map((skill) => skill.textContent.trim()),
        linkedin: card.querySelector('a[href*="linkedin.com"]')?.getAttribute("href") || "",
        github: card.querySelector('a[href*="github.com"]')?.getAttribute("href") || "",
        photo,
        contact: card.querySelector('a[href^="tel:"]')?.textContent.trim().replace(/^\+91\s*/, "") || ""
      };
    }).filter(Boolean);
  }

  async function loadDashboardContent() {
    loadedContent = await backend.loadContent({ includePastVolunteers: true });
    const data = window.INITIAL_EDC_DATA;

    events = Array.isArray(loadedContent.events) ? loadedContent.events : (data.events || []);
    setEditorValue("stats", loadedContent.stats || data.stats || []);
    setEditorValue("initiatives", loadedContent.initiatives || data.initiatives || []);
    setEditorValue("homepage", { ...homepageDefaults, ...(loadedContent.homepage || {}) });
    displayEvents();
    const storedMembers = Array.isArray(loadedContent.members) ? loadedContent.members : null;
    members = storedMembers
      ? storedMembers.filter((member) => !backend.isPastVolunteerMember(member))
      : await loadStaticMembers();
    const removedCount = storedMembers ? storedMembers.length - members.length : 0;
    if (removedCount > 0) {
      await backend.saveContent("members", members);
      loadedContent.members = members;
    }
    displayMembers();
    displayFormerMembers();
    if (removedCount > 0) {
      showMessage(
        membersMessage,
        `Removed ${removedCount} Past Volunteer ${removedCount === 1 ? "member" : "members"} and saved the cleaned roster.`,
        "success"
      );
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
      document.querySelectorAll(".admin-content-panel").forEach((panel) => {
        panel.hidden = panel.id !== tab.dataset.panel;
      });
    });
  });

  if (!backend || !backend.configured) {
    loginButton.disabled = true;
    showMessage(configNotice, "Backend setup required: add the Supabase project URL and anon key in supabase-config.js, then run supabase/setup.sql.", "error");
  } else if (!backend.client) {
    loginButton.disabled = true;
    showMessage(configNotice, "Supabase client could not load. Check your internet connection and reload this page.", "error");
  } else {
    configNotice.textContent = "";
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!backend || !backend.client) return;

    showMessage(loginMessage, "Signing in…", "");
    const { data, error } = await backend.client.auth.signInWithPassword({
      email: document.getElementById("admin-email").value.trim(),
      password: document.getElementById("admin-password").value
    });

    if (error) {
      showMessage(loginMessage, error.message, "error");
      return;
    }

    if (!isAdmin(data.user)) {
      await backend.client.auth.signOut();
      showMessage(loginMessage, "This account does not have administrator access.", "error");
      return;
    }

    showDashboard(data.user);
    showMessage(loginMessage, "", "");
    try {
      await loadDashboardContent();
    } catch (loadError) {
      console.error("Could not load admin content:", loadError);
      showMessage(membersMessage, `Could not load content: ${loadError.message}`, "error");
    }
  });

  document.getElementById("admin-logout").addEventListener("click", async () => {
    const { error } = await backend.client.auth.signOut();
    if (error) {
      showMessage(membersMessage, `Could not sign out: ${error.message}`, "error");
      return;
    }
    loggedInUser = null;
    showLogin();
  });

  memberForm.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const member = memberFromForm();
      const existingIndex = members.findIndex((item) => item.id === member.id);
      if (existingIndex >= 0) members[existingIndex] = member;
      else members.unshift(member);

      resetMemberForm();
      displayMembers();
      displayFormerMembers();
      showMessage(membersMessage, "Roster changed. Save the roster to publish these changes.", "");
    } catch (error) {
      showMessage(membersMessage, error.message, "error");
    }
  });

  cancelMemberEdit.addEventListener("click", resetMemberForm);

  eventForm.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const updatedEvent = eventFromForm();
      const existingIndex = events.findIndex((item) => item.id === updatedEvent.id);
      if (existingIndex >= 0) events[existingIndex] = updatedEvent;
      else events.unshift(updatedEvent);

      resetEventForm();
      displayEvents();
      showMessage(eventsMessage, "Event updated in this draft. Save events to publish the changes.", "");
    } catch (error) {
      showMessage(eventsMessage, error.message, "error");
    }
  });

  cancelEventEdit.addEventListener("click", resetEventForm);

  eventsSaveButton.addEventListener("click", async () => {
    if (!loggedInUser || !isAdmin(loggedInUser)) {
      showMessage(eventsSaveMessage, "Administrator access is required to publish changes.", "error");
      return;
    }

    try {
      await backend.saveContent("events", events);
      loadedContent.events = events;
      showMessage(eventsSaveMessage, "Events published successfully.", "success");
      showMessage(eventsMessage, "", "");
    } catch (error) {
      showMessage(eventsSaveMessage, `Could not publish events: ${error.message}`, "error");
    }
  });

  memberSaveButton.addEventListener("click", async () => {
    if (!loggedInUser || !isAdmin(loggedInUser)) {
      showMessage(membersMessage, "Administrator access is required to publish changes.", "error");
      return;
    }

    try {
      await backend.saveContent("members", members);
      loadedContent.members = members;
      showMessage(membersMessage, "Team roster published successfully.", "success");
    } catch (error) {
      showMessage(membersMessage, `Could not publish roster: ${error.message}`, "error");
    }
  });

  contentForms.forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = form.querySelector(".admin-message");
      if (!loggedInUser || !isAdmin(loggedInUser)) {
        showMessage(message, "Administrator access is required to publish changes.", "error");
        return;
      }

      const key = form.dataset.contentKey;
      const textarea = form.querySelector("textarea");
      try {
        const value = JSON.parse(textarea.value);
        const valid = key === "homepage"
          ? value && typeof value === "object" && !Array.isArray(value)
          : Array.isArray(value);
        if (!valid) {
          throw new Error(key === "homepage" ? "Homepage content must be a JSON object." : "This section must be a JSON array.");
        }

        await backend.saveContent(key, value);
        loadedContent[key] = value;
        showMessage(message, "Published successfully.", "success");
      } catch (error) {
        showMessage(message, `Could not publish: ${error.message}`, "error");
      }
    });
  });

  async function restoreSession() {
    if (!backend || !backend.client) return;
    const { data, error } = await backend.client.auth.getSession();
    if (error) {
      showMessage(loginMessage, `Could not restore sign-in: ${error.message}`, "error");
      return;
    }

    const user = data.session && data.session.user;
    if (!user) return;
    if (!isAdmin(user)) {
      await backend.client.auth.signOut();
      showMessage(loginMessage, "This account does not have administrator access.", "error");
      return;
    }

    showDashboard(user);
    try {
      await loadDashboardContent();
    } catch (loadError) {
      console.error("Could not load admin content:", loadError);
      showMessage(membersMessage, `Could not load content: ${loadError.message}`, "error");
    }
  }

  restoreSession();
})();
