(function () {
  "use strict";

  function isFormerMember(member) {
    return member && (
      member.status === "former" ||
      (typeof member.category === "string" && /\bformer\b/i.test(member.category))
    );
  }

  function safePhotoUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    const url = value.trim();
    if (/^(\/|\.\/|assets\/)/i.test(url) && !url.startsWith("//")) return url;

    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : "";
    } catch {
      return "";
    }
  }

  function initials(name) {
    return String(name || "EDC")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
  }

  function renderFormerMembers(members) {
    const section = document.getElementById("recent-former-section");
    const grid = document.getElementById("recent-former-grid");
    const message = document.getElementById("recent-former-message");
    if (!section || !grid || !message) return;

    const formerMembers = members.filter((member) =>
      isFormerMember(member) && !window.EDCBackend.isPastVolunteerMember(member)
    );
    if (!formerMembers.length) return;

    section.hidden = false;
    message.hidden = true;
    grid.replaceChildren();

    formerMembers.forEach((member) => {
      const card = document.createElement("article");
      card.className = "member-card";

      const avatar = document.createElement("div");
      avatar.className = "avatar";
      avatar.setAttribute("aria-hidden", "true");
      const photo = safePhotoUrl(member.photo);
      if (photo) {
        const image = document.createElement("img");
        image.src = photo;
        image.alt = "";
        image.loading = "lazy";
        avatar.replaceChildren(image);
      } else {
        avatar.textContent = initials(member.name);
      }

      const name = document.createElement("h3");
      name.textContent = member.name || "EDC Member";
      const status = document.createElement("span");
      status.className = "role";
      status.textContent = member.badge || (
        member.name === "Shruti Biswas" ? "Former Lead Developer" : "Former Core Member"
      );
      const role = document.createElement("p");
      role.className = "former-member-role";
      role.textContent = member.role || member.designation || "Core Member";
      const term = document.createElement("span");
      term.className = "term";
      term.textContent = `Former member since ${member.formerMemberSince || "graduation"}`;

      card.append(avatar, name, status, role, term);
      grid.appendChild(card);
    });
  }

  async function loadFormerMembers() {
    const section = document.getElementById("recent-former-section");
    const message = document.getElementById("recent-former-message");
    if (!section || !message || !window.EDCBackend) return;

    try {
      const content = await window.EDCBackend.loadContent();
      renderFormerMembers(Array.isArray(content.members) ? content.members : []);
    } catch (error) {
      console.error("Could not load former EDC members:", error);
      section.hidden = false;
      message.hidden = false;
      message.textContent = "Former members could not be loaded. Please try again later.";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadFormerMembers, { once: true });
  } else {
    loadFormerMembers();
  }
})();
