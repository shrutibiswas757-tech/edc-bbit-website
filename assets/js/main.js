/**
 * EDC BBIT - Main Application Logic
 * Interactive features: Core Team self-registration, filtering, student join pass,
 * dynamic event gallery with photo carousels & drive links, interactive ecosystem universe with double-click dossiers,
 * and Alumni & Founding Pioneers directory.
 * 
 * Developer & Organizer: Shruti Biswas
 */

// Retrieve Seed Data safely across local file:// and web server contexts
const INITIAL_EDC_DATA = (typeof window !== 'undefined' && window.INITIAL_EDC_DATA) ? window.INITIAL_EDC_DATA : {
  cellInfo: {},
  stats: [],
  initiatives: [],
  ecosystemNodes: [],
  events: [],
  facultyLeadership: [],
  coreMembers: [],
  alumniMembers: []
};

// LocalStorage Keys (bumped to v4 to ensure fresh seed synchronization)
const STORAGE_KEYS = {
  APPLICATIONS: "edc_bbit_student_apps_v2"
};

const CORE_MEMBER_BIO_OVERRIDES = {
  "Rajib Karmakar": "Leads EDC planning and event execution, bringing core initiatives together and helping student teams move their ideas forward.",
  "Supravat Pal": "Coordinates innovation activities, technical reviews, and event operations, helping teams stay aligned from planning through delivery.",
  "Avinaba Mitra": "Leads innovation planning and hackathon tracks, coordinating technical operations and helping student teams turn ideas into working solutions.",
  "Tirtha Shankar Khan": "Supports technical planning and cross-club coordination, helping deliver collaborative hackathons and student innovation projects.",
  "Arva Jatin": "Coordinates student engagement and EDC operations, supporting outreach, administration, and ideation programs."
};

// Application State
const state = {
  teamMembers: [],
  alumniMembers: [],
  activeTeamFilter: 'all',
  activeAlumniFilter: 'all',
  activeEventFilter: 'all',
  teamSearchQuery: '',
  alumniSearchQuery: '',
  selectedPlanetId: 'bbit-campus',
  studentApplications: []
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const content = await window.EDCBackend.loadContent();
    window.EDC_CMS_CONTENT = content;

    if (Array.isArray(content.events)) INITIAL_EDC_DATA.events = content.events;
    if (Array.isArray(content.stats)) INITIAL_EDC_DATA.stats = content.stats;
    if (Array.isArray(content.initiatives)) INITIAL_EDC_DATA.initiatives = content.initiatives;
    if (content.homepage && typeof content.homepage === "object" && !Array.isArray(content.homepage)) {
      applyHomepageContent(content.homepage);
    }
  } catch (error) {
    console.error("Could not load published website content from Supabase:", error);
    window.EDC_CMS_CONTENT = {};
  }

  initStorage();
  if (Array.isArray(window.EDC_CMS_CONTENT.members)) {
    state.teamMembers = window.EDC_CMS_CONTENT.members;
    state.alumniMembers = [
      ...(INITIAL_EDC_DATA.alumniMembers || []),
      ...state.teamMembers.filter(isFormerMember)
    ];
  }
  async function refreshApprovedMembers() {
    const approved = await window.EDCBackend.loadApprovedMembers();
    const approvedCards = approved.map((member) => ({
      id: member.id, name: member.name, role: "EDC Student Member", designation: "EDC Student Member",
      department: member.dept, year: member.year, category: "approved member", skills: member.interests || [], bio: "Approved EDC BBIT student member."
    }));
    state.teamMembers = deduplicateMembers([...state.teamMembers.filter((member) => member.category !== "approved member"), ...approvedCards]);
    renderTeam();
  }
  try { await refreshApprovedMembers(); } catch (error) { console.warn("Could not load approved student members:", error); }
  initNavigation();
  renderStats();
  renderInitiatives();
  renderEvents('all');
  renderEventPhotoStrip();
  initEventFilters();
  initEventModal();
  renderTeam();
  renderAlumni();
  initTeamFilters();
  initAlumniFilters();
  initEcosystemUniverse();
  initStudentJoinForm();
  initContactForm();
  initCursorSpotlight();
  initHeroScrollCue();
  initFaqAccordion();
  initScrollReveals();
  window.setInterval(() => { if (!document.hidden) refreshApprovedMembers().catch((error) => console.warn("Could not refresh approved members:", error)); }, 60000);
});

function initHeroScrollCue() {
  const cue = document.querySelector(".hero-scroll-cue");
  if (!cue) return;
  cue.addEventListener("click", (event) => {
    const target = document.querySelector(cue.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
  let frame = 0;
  const updateVisibility = () => {
    frame = 0;
    const hidden = window.scrollY > 80;
    document.documentElement.classList.toggle("hero-cue-hidden", hidden);
    if (hidden) {
      cue.setAttribute("aria-hidden", "true");
      cue.setAttribute("tabindex", "-1");
    } else {
      cue.removeAttribute("aria-hidden");
      cue.removeAttribute("tabindex");
    }
  };
  updateVisibility();
  window.addEventListener("scroll", () => {
    if (!frame) frame = window.requestAnimationFrame(updateVisibility);
  }, { passive: true });
}

function applyHomepageContent(content) {
  const textTargets = {
    "home-label": content.heroLabel,
    "home-title": content.heroTitle,
    "home-description": content.heroDescription,
    "about-title": content.aboutTitle,
    "about-description": content.aboutDescription
  };

  Object.entries(textTargets).forEach(([id, value]) => {
    const target = document.getElementById(id);
    if (target && typeof value === "string") target.textContent = value;
  });

  const highlights = document.getElementById("home-highlights");
  if (highlights && Array.isArray(content.heroHighlights)) {
    highlights.replaceChildren();
    content.heroHighlights.forEach((text) => {
      if (typeof text !== "string") return;
      const item = document.createElement("span");
      item.textContent = text;
      highlights.appendChild(item);
    });
  }
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    const message = document.getElementById("contact-form-message");
    button.disabled = true;
    try {
      await window.EDCBackend.submitContactMessage({ id: crypto.randomUUID ? crypto.randomUUID() : `message-${Date.now()}`, name: form.querySelector('[name="name"]').value.trim(), email: form.querySelector('[name="email"]').value.trim(), subject: form.querySelector('[name="subject"]').value.trim(), message: form.querySelector('[name="message"]').value.trim() });
      form.reset(); message.textContent = "Thanks — your message has been sent to the EDC team.";
    } catch (error) { message.textContent = error.message || "Message could not be sent. Please email edc.bbit.official@gmail.com."; }
    button.disabled = false;
  });
}

function initCursorSpotlight() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const spotlight = document.createElement("div"); spotlight.className = "cursor-spotlight"; spotlight.setAttribute("aria-hidden", "true"); document.body.appendChild(spotlight);
  let frame = 0;
  window.addEventListener("pointermove", (event) => {
    if (frame) return;
    frame = requestAnimationFrame(() => { spotlight.style.setProperty("--cursor-x", `${event.clientX}px`); spotlight.style.setProperty("--cursor-y", `${event.clientY}px`); spotlight.classList.add("is-visible"); frame = 0; });
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => spotlight.classList.remove("is-visible"));
}

/**
 * Storage Initialization
 */
function initStorage() {
  state.alumniMembers = [...(INITIAL_EDC_DATA.alumniMembers || [])];

  const staticMembers = extractStaticTeamMembers();

  if (staticMembers.length > 0) {
    state.teamMembers = deduplicateMembers(staticMembers);
  } else {
    // Fallback if static team cards cannot be found.
    state.teamMembers = [...(INITIAL_EDC_DATA.coreMembers || [])];
  }

  const storedApps = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);

  if (storedApps) {
    try {
      const applications = JSON.parse(storedApps);
      if (Array.isArray(applications)) {
        state.studentApplications = applications;
      } else {
        console.error('Saved student applications are not in the expected list format.');
      }
    } catch (error) {
      console.error('Could not read saved student applications:', error);
      state.studentApplications = [];
    }
  }
}

function extractStaticTeamMembers() {
  const cards = document.querySelectorAll("#team-grid .team-card");

  return Array.from(cards).map((card, index) => {
    const name =
      card.querySelector(".member-name")?.textContent.trim() || "";

    if (!name) return null;

    const role =
      card.querySelector(".member-role")?.textContent.trim() ||
      "Member";

    const departmentText =
      card.querySelector(".member-dept")?.textContent.trim() ||
      "Engineering (BBIT)";

    const yearMatch = departmentText.match(/(4th|3rd|2nd)\s*Year/i);
    const year = yearMatch ? `${yearMatch[1]} Year` : "Core Team";

    const department = departmentText
      .replace(/•.*(4th|3rd|2nd)\s*Year.*$/i, "")
      .replace(/\s*•\s*$/, "")
      .trim();

    const photoElement = card.querySelector(".member-avatar img");
    const photo = photoElement?.getAttribute("src") || "";
    const photoClass = photoElement?.getAttribute("class") || "";

    const linkedinElement =
      card.querySelector('a[href*="linkedin.com"]');
    const githubElement =
      card.querySelector('a[href*="github.com"]');

    const skills = Array.from(
      card.querySelectorAll(".skill-tag")
    ).map(skill => skill.textContent.trim());

    const bio =
      card.querySelector(".member-bio")?.textContent.trim() ||
      "Active team member advancing entrepreneurship initiatives at EDC BBIT.";

    const normalizedRole = role.toLowerCase();

    const isCore =
      normalizedRole.includes("core") ||
      normalizedRole.includes("lead");

    let category = isCore ? "core" : "volunteer";

    if (year !== "Core Team") {
      category += ` ${year.toLowerCase()}`;
    }

    const idName = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return {
      id: `index-member-${index + 1}-${idName}`,
      name,
      role,
      designation: role,
      year,
      department: department || "Engineering (BBIT)",
      category,
      bio,
      skills,
      linkedin: linkedinElement?.getAttribute("href") || "",
      github: githubElement?.getAttribute("href") || "",
      photo,
      photoClass,
      initials: getInitials(name),
      avatarBg: "linear-gradient(135deg, #18181b, #000000)",
      isHighlight: normalizedRole.includes("developer")
    };
  }).filter(Boolean);
}

function deduplicateMembers(members) {
  const seen = new Set();

  return members.filter(member => {
    if (!member || !member.name || window.EDCBackend.isPastVolunteerMember(member)) return false;

    const key = member.name.toLowerCase().trim();

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

function initScrollReveals() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const revealSelector = [
    ".strip-hero-copy > *",
    ".strip-hero-mark",
    "main > section > .container > *",
    ".universe-shell",
    ".universe-detail",
    ".section-header",
    ".about-grid > *",
    ".faculty-grid > *",
    ".initiatives-grid > *",
    "#events-grid > *",
    "#team-grid > *",
    "#alumni-grid > *",
    ".join-grid > *",
    ".faq-item",
    ".contact-card-box",
    ".site-footer > *"
  ].join(", ");
  const revealItems = document.querySelectorAll(revealSelector);

  document.documentElement.dataset.scrollReveals = "enabled";
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.scrollVisible = "true";
      currentObserver.unobserve(entry.target);
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.12
  });

  revealItems.forEach((item, index) => {
    item.dataset.scrollReveal = "true";
    item.style.setProperty("--scroll-reveal-delay", `${(index % 4) * 65}ms`);
    observer.observe(item);
  });
}

/**
 * Navigation & Scroll Highlighting
 */
function initNavigation() {
  const hamburgerBtn = document.getElementById('hamburger-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (hamburgerBtn && mobileDrawer) {
    const setMenuOpen = (isOpen) => {
      mobileDrawer.classList.toggle('open', isOpen);
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      mobileDrawer.inert = !isOpen;
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      hamburgerBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      hamburgerBtn.innerHTML = isOpen
        ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
        : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';
    };

    hamburgerBtn.addEventListener('click', () => {
      setMenuOpen(!mobileDrawer.classList.contains('open'));
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setMenuOpen(false);
        hamburgerBtn.focus();
      }
    });
  }

  // Active Link Highlight on Scroll
  const sections = document.querySelectorAll('section[id], div[id="alumni-section"]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 140;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.desktop-nav a[href*="${sectionId}"]`);
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        if (navLink) navLink.classList.add('active');
      } else {
        if (navLink) navLink.classList.remove('active');
      }
    });
  });
}

/**
 * Render Key Statistics
 */
function renderStats() {
  const container = document.getElementById('stats-strip');
  if (!container) return;

  container.innerHTML = INITIAL_EDC_DATA.stats.map(stat => `
    <div class="stat-card glass-panel">
      <div class="stat-number">${escapeHtml(stat.value)}</div>
      <div class="stat-label">${escapeHtml(stat.label)}</div>
    </div>
  `).join('');
}

/**
 * Render Core Initiatives / Pillars
 */
function renderInitiatives() {
  const grid = document.getElementById('initiatives-grid');
  if (!grid) return;

  grid.innerHTML = INITIAL_EDC_DATA.initiatives.map(item => `
    <article class="initiative-card glass-panel">
      <div class="initiative-icon-wrap">
        ${getIconSvg(item.icon)}
      </div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.description)}</p>
      <div class="initiative-tags">
        ${(item.tags || []).map(tag => `<span class="init-tag">${escapeHtml(tag)}</span>`).join('')}
      </div>
    </article>
  `).join('');
}

/**
 * Render Flagship Events Gallery
 */
function renderEvents(category = 'all') {
  const grid = document.getElementById('events-grid');
  if (!grid) return;

  const events = INITIAL_EDC_DATA.events || [];
  const filtered = category === 'all' 
    ? events 
    : events.filter(e => e.category === category);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="glass-panel" style="grid-column: 1 / -1; padding: 3rem; text-align: center;">
        <p style="color: var(--text-muted); font-size: 1.1rem;">No events found in this category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((evt, idx) => {
    const hasWinners = evt.winners && (evt.winners.pitch || evt.winners.poster);
    const attendanceLink = getSafeMemberUrl(evt.links?.attendance);
    const feedbackLink = getSafeMemberUrl(evt.links?.feedback);
    const mediaLink = getSafeMemberUrl(evt.links?.media);
    const hasLinks = attendanceLink || feedbackLink || mediaLink;
    const coverImage = getSafeMemberUrl(evt.coverImage, true);
    
    return `
      <article class="event-card glass-panel ${idx === 0 && category === 'all' ? 'featured-event' : ''}" data-event-id="${escapeHtml(evt.id)}">
        <div class="event-image-wrap">
          <img src="${escapeHtml(coverImage)}" alt="${escapeHtml(evt.title)}" class="event-cover-img" loading="lazy" onerror="this.src='assets/images/events/bbit-campus.jpg'">
          <span class="event-badge-floating">${escapeHtml(evt.badge || 'Official Event')}</span>
        </div>

        <div class="event-content-body">
          <div class="event-date-venue">
            <span>📅 ${escapeHtml(evt.date)}</span>
            <span>📍 ${escapeHtml(evt.venue)}</span>
          </div>

          <h3 class="event-title">${escapeHtml(evt.title)}</h3>
          <p class="event-description">${escapeHtml(evt.description)}</p>

          ${hasWinners ? `
            <div class="event-winners-highlight">
              <strong>🏆 Top Awardees:</strong>
              <span>${evt.winners.pitch ? evt.winners.pitch[0].team : evt.winners.poster[0].team} (1st Prize)</span>
            </div>
          ` : ''}

          ${evt.speaker ? `
            <div class="event-speaker-highlight">
              <strong>🎙️ Keynote:</strong> ${escapeHtml(evt.speaker.name)}
            </div>
          ` : ''}

          <div class="event-meta-pill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <span>${escapeHtml(evt.stats || 'EDC BBIT Milestone')}</span>
          </div>

          <div class="event-card-actions">
            <button class="btn btn-primary btn-sm view-event-btn" data-event-id="${escapeHtml(evt.id)}">
              📸 View Report &amp; Gallery
            </button>
            ${hasLinks ? `
              <a href="${escapeHtml(attendanceLink || feedbackLink || mediaLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" title="View Official Report / Links">
                📄 Docs
              </a>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Attach click listeners to cards & buttons
  grid.querySelectorAll('.view-event-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEventModal(btn.dataset.eventId);
    });
  });

  grid.querySelectorAll('.event-card').forEach(card => {
    card.addEventListener('click', () => {
      openEventModal(card.dataset.eventId);
    });
  });
}

function renderEventPhotoStrip() {
  const strip = document.getElementById('event-photo-strip');
  const track = document.getElementById('event-photo-strip-track');
  if (!strip || !track) return;

  const photoUrl = (value) => {
    const safeUrl = getSafeMemberUrl(value, true);
    if (!safeUrl) return '';
    const pathname = safeUrl.split(/[?#]/, 1)[0];
    const filename = pathname.slice(pathname.lastIndexOf('/') + 1);
    if (/(?:poster|flyer|logo|bbit-campus|sales_marketing_img2|school_outreach_img2)/i.test(filename)) return '';
    return safeUrl;
  };

  const photos = [];
  const seen = new Set();
  for (const event of INITIAL_EDC_DATA.events || []) {
    const candidates = [event.coverImage, ...(Array.isArray(event.gallery) ? event.gallery : [])];
    const src = candidates.map(photoUrl).find((url) => url && !seen.has(url));
    if (!src) continue;
    seen.add(src);
    photos.push({ src, title: event.title || 'EDC BBIT event' });
    if (photos.length >= 12) break;
  }

  track.replaceChildren();
  strip.hidden = photos.length === 0;
  if (!photos.length) return;

  const filledPhotos = Array.from({ length: Math.max(5, photos.length) }, (_, index) => photos[index % photos.length]);
  const group = document.createElement('div');
  group.className = 'event-photo-strip-group';
  group.setAttribute('role', 'list');
  filledPhotos.forEach(({ src, title }) => {
    const card = document.createElement('div');
    card.className = 'event-photo-strip-card';
    card.setAttribute('role', 'listitem');
    const image = document.createElement('img');
    image.src = src;
    image.alt = title;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.draggable = false;
    card.append(image);
    group.append(card);
  });

  const setSpeed = () => {
    const firstGroup = track.querySelector('.event-photo-strip-group');
    const width = firstGroup?.scrollWidth || 0;
    if (width) track.style.setProperty('--event-photo-strip-duration', `${width / 45}s`);
  };

  if (!track.dataset.imageErrorsBound) {
    track.addEventListener('pointerdown', () => track.classList.add('is-held'), { passive: true });
    window.addEventListener('pointerup', () => track.classList.remove('is-held'), { passive: true });
    window.addEventListener('pointercancel', () => track.classList.remove('is-held'), { passive: true });
    track.addEventListener('error', (event) => {
      if (!(event.target instanceof HTMLImageElement)) return;
      const failedSrc = event.target.src;
      track.querySelectorAll('.event-photo-strip-card img').forEach((image) => {
        if (image.src === failedSrc) image.closest('.event-photo-strip-card')?.remove();
      });
      const firstGroup = track.querySelector('.event-photo-strip-group');
      strip.hidden = !firstGroup?.querySelector('.event-photo-strip-card');
      if (firstGroup?.scrollWidth) track.style.setProperty('--event-photo-strip-duration', `${firstGroup.scrollWidth / 45}s`);
    }, true);
    track.dataset.imageErrorsBound = 'true';
  }

  const duplicateGroup = group.cloneNode(true);
  duplicateGroup.setAttribute('aria-hidden', 'true');
  duplicateGroup.setAttribute('role', 'presentation');
  track.append(group, duplicateGroup);
  setSpeed();
  window.addEventListener('resize', setSpeed, { passive: true });
}

/**
 * Event Filter Pills Initialization
 */
function initEventFilters() {
  const filterBtns = document.querySelectorAll('.event-filter-btn');
  const labels = {
    all: 'All Events',
    competitions: 'Competitions & Hackathons',
    workshops: 'Workshops & Masterclasses',
    outreach: 'Outreach & STEM'
  };
  filterBtns.forEach(btn => {
    const key = btn.dataset.category;
    const count = key === 'all'
      ? (INITIAL_EDC_DATA.events || []).length
      : (INITIAL_EDC_DATA.events || []).filter(evt => evt.category === key).length;
    if (labels[key]) btn.textContent = `${labels[key]} (${count})`;
  });
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeEventFilter = btn.dataset.category;
      renderEvents(state.activeEventFilter);
    });
  });
}

/**
 * Event Detail Modal Setup & Display
 */
function initEventModal() {
  const modal = document.getElementById('event-detail-modal');
  const closeBtn = document.getElementById('close-event-modal-btn');
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.close());
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
}

function openEventModal(eventId) {
  const modal = document.getElementById('event-detail-modal');
  if (!modal) return;

  const evt = (INITIAL_EDC_DATA.events || []).find(e => e.id === eventId);
  if (!evt) return;

  // Header info
  document.getElementById('event-modal-badge').textContent = evt.badge || 'Official Event';
  document.getElementById('event-modal-title').textContent = evt.title;
  document.getElementById('event-modal-meta').innerHTML = `
    <span>📅 <strong>Date:</strong> ${escapeHtml(evt.date)}</span>
    <span>📍 <strong>Venue:</strong> ${escapeHtml(evt.venue)}</span>
  `;

  // Gallery
  const gallery = (evt.gallery || [])
    .map(image => getSafeMemberUrl(image, true))
    .filter(Boolean);
  if (gallery.length === 0) {
    gallery.push(getSafeMemberUrl(evt.coverImage, true) || 'assets/images/events/bbit-campus.jpg');
  }
  const mainImg = document.getElementById('event-modal-main-img');
  mainImg.src = gallery[0];
  mainImg.alt = evt.title;

  const thumbsContainer = document.getElementById('event-modal-thumbs');
  thumbsContainer.innerHTML = gallery.map((img, i) => `
    <button type="button" class="event-thumb-btn ${i === 0 ? 'active' : ''}" data-src="${escapeHtml(img)}">
      <img src="${escapeHtml(img)}" alt="Thumbnail ${i + 1}" loading="lazy">
    </button>
  `).join('');

  thumbsContainer.querySelectorAll('.event-thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      thumbsContainer.querySelectorAll('.event-thumb-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mainImg.src = btn.dataset.src;
    });
  });

  // Description
  document.getElementById('event-modal-desc').textContent = evt.description;

  // Winners Section
  const winnersBox = document.getElementById('event-modal-winners-box');
  if (evt.winners) {
    winnersBox.style.display = 'block';
    let html = '<h4>🏆 Competition Winners</h4>';
    if (evt.winners.pitch) {
      html += '<div style="margin-bottom: 0.8rem;"><strong>Pitch Competition:</strong><ul class="modal-list">';
      evt.winners.pitch.forEach(w => {
        html += `<li><strong>${escapeHtml(w.prize)}:</strong> ${escapeHtml(w.team)} (<em>${escapeHtml(w.theme)}</em>)</li>`;
      });
      html += '</ul></div>';
    }
    if (evt.winners.poster) {
      html += '<div><strong>Poster Competition:</strong><ul class="modal-list">';
      evt.winners.poster.forEach(w => {
        html += `<li><strong>${escapeHtml(w.prize)}:</strong> ${escapeHtml(w.team)} (<em>${escapeHtml(w.theme)}</em>)</li>`;
      });
      html += '</ul></div>';
    }
    winnersBox.innerHTML = html;
  } else {
    winnersBox.style.display = 'none';
  }

  // Speaker / Judges Section
  const speakerJudgesBox = document.getElementById('event-modal-judges-box');
  if (evt.speaker) {
    speakerJudgesBox.style.display = 'block';
    speakerJudgesBox.innerHTML = `
      <h4>🎙️ Featured Keynote Speaker</h4>
      <div class="speaker-profile-card">
        <strong>${escapeHtml(evt.speaker.name)}</strong>
        <span>${escapeHtml(evt.speaker.role)}</span>
        <p style="font-size: 0.85rem; margin-top: 0.4rem; color: var(--text-muted);">${escapeHtml(evt.speaker.credentials)}</p>
      </div>
    `;
  } else if (evt.judges && evt.judges.length) {
    speakerJudgesBox.style.display = 'block';
    speakerJudgesBox.innerHTML = `
      <h4>⚖️ Distinguished Judges Panel</h4>
      <ul class="modal-list">
        ${evt.judges.map(j => `<li><strong>${escapeHtml(j.name)}</strong> — ${escapeHtml(j.role)}</li>`).join('')}
      </ul>
    `;
  } else if (evt.speakers && evt.speakers.length) {
    speakerJudgesBox.style.display = 'block';
    speakerJudgesBox.innerHTML = `
      <h4>🎙️ Session Speakers</h4>
      <ul class="modal-list">
        ${evt.speakers.map(s => `<li><strong>${escapeHtml(s.name)}</strong> — ${escapeHtml(s.role)}</li>`).join('')}
      </ul>
    `;
  } else {
    speakerJudgesBox.style.display = 'none';
  }

  // Highlights
  const highlightsBox = document.getElementById('event-modal-highlights');
  if (evt.highlights && evt.highlights.length) {
    highlightsBox.style.display = 'block';
    highlightsBox.innerHTML = `
      <h4>✨ Key Event Outcomes &amp; Topics</h4>
      <ul class="modal-list">
        ${evt.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
      </ul>
    `;
  } else {
    highlightsBox.style.display = 'none';
  }

  // Links & Drive Action buttons
  const linksBox = document.getElementById('event-modal-links-box');
  if (evt.links) {
    let linksHtml = '';
    const attendanceLink = getSafeMemberUrl(evt.links.attendance);
    const mediaLink = getSafeMemberUrl(evt.links.media);
    const feedbackLink = getSafeMemberUrl(evt.links.feedback);
    const facebookLink = getSafeMemberUrl(evt.links.facebook);
    if (attendanceLink) {
      linksHtml += `<a href="${escapeHtml(attendanceLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">📋 Attendance &amp; Participants (Drive)</a>`;
    }
    if (mediaLink) {
      linksHtml += `<a href="${escapeHtml(mediaLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🎬 Media Coverage (Drive)</a>`;
    }
    if (feedbackLink) {
      linksHtml += `<a href="${escapeHtml(feedbackLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">📊 Participant Feedback Sheet</a>`;
    }
    if (facebookLink) {
      linksHtml += `<a href="${escapeHtml(facebookLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">🌐 Facebook Coverage</a>`;
    }
    linksBox.innerHTML = linksHtml;
    linksBox.style.display = linksHtml ? 'flex' : 'none';
  } else {
    linksBox.style.display = 'none';
  }

  modal.showModal();
}

/**
 * Ecosystem Universe (Interactive Planets with Double-Click Full Dossier)
 */
function initEcosystemUniverse() {
  const stage = document.querySelector('.universe-stage');
  const planetModal = document.getElementById('planet-detail-modal');
  const closePlanetModalBtn = document.getElementById('close-planet-modal-btn');
  const openDossierBtn = document.getElementById('open-planet-modal-btn');
  const canvas = stage?.querySelector('.universe-starfield');
  const context = canvas?.getContext('2d');
  const planets = stage ? [...stage.querySelectorAll('.universe-node')] : [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = 0;
  let visible = true;
  let rotation = 0;
  let dragPointer = null;
  let dragged = false;
  let suppressClick = false;
  let lastTouchNode = '';
  let lastTouchAt = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  const random = (min, max) => min + Math.random() * (max - min);
  const particles = Array.from({ length: 255 }, () => ({
    arm: Math.floor(Math.random() * 3),
    progress: Math.random(),
    scatter: random(-0.07, 0.07),
    size: random(0.45, 1.45),
    phase: random(0, Math.PI * 2),
    speed: random(0.55, 1.5),
    tint: Math.random()
  }));

  function placePlanets() {
    if (!stage) return;
    const small = stage.clientWidth <= 520;
    const desktopPositions = [
      [18, 31], [34, 16], [66, 16], [84, 35], [79, 70], [50, 84], [18, 68]
    ];
    const mobilePositions = [
      [30, 5], [70, 17], [30, 29], [70, 36], [30, 64], [70, 76], [30, 88]
    ];
    planets.forEach((planet, index) => {
      const [x, y] = (small ? mobilePositions : desktopPositions)[index] || [50, 50];
      planet.style.setProperty('--planet-x', `${x}%`);
      planet.style.setProperty('--planet-y', `${y}%`);
    });
  }

  function orbitPlanets(now) {
    if (!stage) return;
    const small = stage.clientWidth <= 520;
    const phases = planets.map((_, index) => -Math.PI / 2 + index * (Math.PI * 2 / planets.length));
    const period = 72000;
    const rx = stage.clientWidth * (small ? .34 : .39);
    const ry = stage.clientHeight * (small ? .35 : .39);
    planets.forEach((planet, index) => {
      const angle = phases[index] + now * Math.PI * 2 / period + rotation;
      const x = stage.clientWidth / 2 + Math.cos(angle) * rx;
      const y = stage.clientHeight / 2 + Math.sin(angle) * ry;
      planet.style.setProperty('--planet-x', `${x / stage.clientWidth * 100}%`);
      planet.style.setProperty('--planet-y', `${y / stage.clientHeight * 100}%`);
    });
  }

  function resizeCanvas() {
    if (!canvas || !context || !stage) return;
    const rect = stage.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    placePlanets();
    drawGalaxy(performance.now());
  }

  function drawGalaxy(now) {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    const radiusX = width * 0.48;
    const radiusY = height * 0.46;
    const spin = rotation + (reducedMotion.matches ? 0 : now * 0.000025);

    // Subtle elliptical tracks line up with the planets' three orbital bands.
    const small = width <= 520;
    const orbitBands = small
      ? [[.34,.35],[.42,.43],[.48,.49]]
      : [[.30,.29],[.39,.39],[.48,.48]];
    orbitBands.forEach(([orbitX, orbitY], index) => {
      context.beginPath();
      context.ellipse(cx, cy, width * orbitX, height * orbitY, 0, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(4, 18, 45, .88)';
      context.lineWidth = 2.15;
      context.shadowColor = 'rgba(2, 10, 28, .4)';
      context.shadowBlur = 3;
      context.stroke();
      context.beginPath();
      context.ellipse(cx, cy, width * orbitX, height * orbitY, 0, 0, Math.PI * 2);
      context.strokeStyle = ['rgba(73, 157, 225, .9)', 'rgba(162, 111, 226, .86)', 'rgba(246, 189, 88, .94)'][index];
      context.lineWidth = .75;
      context.shadowBlur = 0;
      context.stroke();
    });
    context.shadowBlur = 0;

    // Faint spiral curves form the arms behind the interactive HTML planets.
    for (let arm = 0; arm < 3; arm += 1) {
      context.beginPath();
      for (let step = 0; step <= 120; step += 1) {
        const progress = step / 120;
        const theta = progress * Math.PI * 2.35 + arm * (Math.PI * 2 / 3) + spin;
        const r = 0.08 + progress * 0.88;
        const x = cx + Math.cos(theta) * radiusX * r;
        const y = cy + Math.sin(theta) * radiusY * r;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = 'rgba(72, 119, 193, 0.36)';
      context.lineWidth = 1.35;
      context.stroke();
    }

    particles.forEach((particle) => {
      const progress = particle.progress;
      const theta = progress * Math.PI * 2.35 + particle.arm * (Math.PI * 2 / 3) + spin;
      const r = (0.08 + progress * 0.88) * (1 + particle.scatter);
      const x = cx + Math.cos(theta) * radiusX * r;
      const y = cy + Math.sin(theta) * radiusY * r;
      const shimmer = reducedMotion.matches ? 0.72 : 0.48 + (Math.sin(now * 0.001 * particle.speed + particle.phase) + 1) * 0.26;
      const color = particle.tint > 0.82 ? `rgba(255, 215, 133, ${shimmer})` : `rgba(177, 204, 255, ${shimmer})`;
      context.beginPath();
      context.arc(x, y, particle.size, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    });
    orbitPlanets(reducedMotion.matches ? 0 : now);
  }

  function shouldAnimate() {
    return Boolean(context) && visible && !planetModal?.open && !reducedMotion.matches;
  }

  function animate(now) {
    frameId = 0;
    if (!shouldAnimate()) return;
    drawGalaxy(now);
    frameId = window.requestAnimationFrame(animate);
  }

  function syncAnimation() {
    const paused = !shouldAnimate();
    stage?.classList.toggle('universe-galaxy-paused', paused);
    if (!paused && !frameId) frameId = window.requestAnimationFrame(animate);
    if (paused && frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      drawGalaxy(performance.now());
    }
  }

  function handleMotionPreference() {
    syncAnimation();
  }

  if (context && stage) {
    if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(stage);
    else window.addEventListener('resize', resizeCanvas, { passive: true });
    resizeCanvas();
    reducedMotion.addEventListener?.('change', handleMotionPreference);
    stage.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      dragPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX };
      dragged = false;
    });
    document.addEventListener('pointermove', (event) => {
      if (!dragPointer || dragPointer.id !== event.pointerId) return;
      const dx = event.clientX - dragPointer.lastX;
      const total = Math.hypot(event.clientX - dragPointer.x, event.clientY - dragPointer.y);
      if (total > 7) {
        dragged = true;
        stage.classList.add('is-dragging');
      }
      if (dragged) {
        rotation += dx * 0.006;
        drawGalaxy(performance.now());
      }
      dragPointer.lastX = event.clientX;
    });
    const finishDrag = (event) => {
      if (!dragPointer || dragPointer.id !== event.pointerId) return;
      if (dragged) {
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 450);
      }
      dragPointer = null;
      stage.classList.remove('is-dragging');
      syncAnimation();
    };
    document.addEventListener('pointerup', finishDrag);
    document.addEventListener('pointercancel', finishDrag);
  }

  if (closePlanetModalBtn && planetModal) {
    closePlanetModalBtn.addEventListener('click', () => planetModal.close());
    planetModal.addEventListener('click', (e) => {
      if (e.target === planetModal) planetModal.close();
    });
    planetModal.addEventListener('close', syncAnimation);
    planetModal.addEventListener('cancel', syncAnimation);
    planetModal.addEventListener('close', () => stage?.classList.remove('is-dossier-open'));
  }

  if (openDossierBtn) {
    openDossierBtn.addEventListener('click', () => {
      openPlanetModal(state.selectedPlanetId);
      stage?.classList.add('is-dossier-open');
      syncAnimation();
    });
  }

  if (!stage) return;

  // A click selects a planet; a second tap on mobile opens its dossier.
  stage.addEventListener('click', (event) => {
    if (suppressClick) {
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const planet = event.target.closest('.universe-node');
    if (!planet) return;

    const nodeId = planet.dataset.nodeId || 'bbit-campus';
    selectPlanet(nodeId);
    const now = performance.now();
    if (event.detail > 0 && nodeId === lastTouchNode && now - lastTouchAt < 420) {
      openPlanetModal(nodeId);
      stage.classList.add('is-dossier-open');
      syncAnimation();
      lastTouchNode = '';
      lastTouchAt = 0;
      return;
    }
    lastTouchNode = event.detail > 0 ? nodeId : '';
    lastTouchAt = event.detail > 0 ? now : 0;
  });

  // Desktop double-click keeps the existing direct-to-dossier interaction.
  stage.addEventListener('dblclick', (event) => {
    const planet = event.target.closest('.universe-node');
    if (!planet) return;

    const nodeId = planet.dataset.nodeId || 'bbit-campus';
    selectPlanet(nodeId);
    openPlanetModal(nodeId);
    stage.classList.add('is-dossier-open');
    syncAnimation();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }, { threshold: 0.08 }).observe(stage);
  }

  // Select initial planet
  selectPlanet('bbit-campus');
  syncAnimation();
}

function selectPlanet(nodeId) {
  state.selectedPlanetId = nodeId;
  const nodes = INITIAL_EDC_DATA.ecosystemNodes || [];
  const node = nodes.find(n => n.id === nodeId) || nodes[0];
  if (!node) return;

  // Highlight active node button
  document.querySelectorAll('.universe-node').forEach(btn => {
    const isMatch = btn.dataset.nodeId === node.id || btn.classList.contains(node.nodeKey);
    btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    if (isMatch) btn.classList.add('active-node');
    else btn.classList.remove('active-node');
  });

  // Update detail box
  const titleEl = document.getElementById('universe-detail-title');
  const descEl = document.getElementById('universe-detail-description');
  const badgeEl = document.getElementById('universe-detail-badge');
  const openBtn = document.getElementById('open-planet-modal-btn');
  const urlLink = document.getElementById('universe-detail-url');

  if (titleEl) titleEl.textContent = node.title;
  if (descEl) descEl.textContent = node.description;
  if (badgeEl) {
    badgeEl.textContent = node.badge || 'Campus Hub';
    badgeEl.className = `universe-detail-badge ${node.legendClass || 'legend-teal'}`;
  }

  if (openBtn) {
    openBtn.style.display = 'inline-flex';
    openBtn.innerHTML = `🔍 Explore ${escapeHtml(node.title)} Dossier`;
  }

  if (urlLink) {
    if (node.url && node.url !== '#') {
      urlLink.style.display = 'inline-flex';
      urlLink.href = node.url;
      urlLink.textContent = node.urlLabel || 'Visit Official Link';
    } else {
      urlLink.style.display = 'none';
    }
  }
}

function openPlanetModal(nodeId) {
  const modal = document.getElementById('planet-detail-modal');
  if (!modal) return;

  const nodes = INITIAL_EDC_DATA.ecosystemNodes || [];
  const node = nodes.find(n => n.id === nodeId) || nodes[0];
  if (!node) return;

  document.getElementById('planet-modal-title').textContent = node.title;
  document.getElementById('planet-modal-badge').textContent = node.badge || 'Ecosystem';
  document.getElementById('planet-modal-overview').textContent = node.overview || node.description;
  document.getElementById('planet-modal-stats').textContent = node.stats || 'Integrated Campus Network';

  const eventsList = document.getElementById('planet-modal-events');
  if (eventsList && node.events) {
    eventsList.innerHTML = node.events.map(ev => `<li>${escapeHtml(ev)}</li>`).join('');
  }

  const actionBtn = document.getElementById('planet-modal-action-btn');
  if (actionBtn) {
    actionBtn.href = node.url || '#';
    actionBtn.querySelector('span').textContent = node.urlLabel || 'Visit Resource Portal';
  }

  if (!modal.open) modal.showModal();
}

/**
 * Team Filtering and Search (2025-26 Committee)
 */
function initTeamFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('team-search-input');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeTeamFilter = btn.dataset.filter;
      renderTeam();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.teamSearchQuery = e.target.value.toLowerCase().trim();
      renderTeam();
    });
  }

  // Export Team Button
  const exportBtn = document.getElementById('export-team-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportTeamData);
  }
}

/**
 * Render 2025-26 Core Team Directory
 */
function renderTeam() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;

  const filtered = state.teamMembers.filter(member =>
    !window.EDCBackend.isPastVolunteerMember(member) && !isFormerMember(member)
  ).filter(member => {
    const filter = (state.activeTeamFilter || 'all').toLowerCase();
    let matchesFilter = false;

    if (filter === 'all') {
      matchesFilter = true;
    } else if (filter === 'core') {
      matchesFilter = (member.designation && member.designation.toLowerCase().includes('core')) || 
                      (member.role && member.role.toLowerCase().includes('core')) ||
                      (member.category && member.category.toLowerCase().includes('core')) ||
                      member.name === "Shruti Biswas";
    } else if (filter === 'volunteer') {
      matchesFilter = (member.designation && member.designation.toLowerCase().includes('volunteer')) || 
                      (member.role && member.role.toLowerCase().includes('volunteer')) ||
                      (member.category && member.category.toLowerCase().includes('volunteer'));
    } else if (filter === '4th') {
      matchesFilter = member.year && member.year.toLowerCase().includes('4th');
    } else if (filter === '3rd') {
      matchesFilter = member.year && member.year.toLowerCase().includes('3rd');
    } else if (filter === '2nd') {
      matchesFilter = member.year && member.year.toLowerCase().includes('2nd');
    } else {
      matchesFilter = (member.category && member.category.toLowerCase().includes(filter)) ||
                      (member.role && member.role.toLowerCase().includes(filter));
    }

    const query = state.teamSearchQuery;
    const matchesSearch = !query ||
      member.name.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query) ||
      (member.designation && member.designation.toLowerCase().includes(query)) ||
      (member.contact && member.contact.toLowerCase().includes(query)) ||
      (member.year && member.year.toLowerCase().includes(query)) ||
      (member.department && member.department.toLowerCase().includes(query)) ||
      (member.skills && member.skills.some(s => s.toLowerCase().includes(query)));

    return matchesFilter && matchesSearch;
  });

  const shrutiIndex = filtered.findIndex(member => member.name === "Shruti Biswas");
  const avinabaIndex = filtered.findIndex(member => member.name === "Avinaba Mitra");
  if (shrutiIndex >= 0 && avinabaIndex >= 0 && shrutiIndex !== avinabaIndex + 1) {
    const [shruti] = filtered.splice(shrutiIndex, 1);
    const updatedAvinabaIndex = filtered.findIndex(member => member.name === "Avinaba Mitra");
    filtered.splice(updatedAvinabaIndex + 1, 0, shruti);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="glass-panel" style="grid-column: 1 / -1; padding: 3rem; text-align: center;">
        <p style="color: var(--text-muted); font-size: 1.1rem; margin-bottom: 1rem;">No team members found matching your search.</p>
        <button class="btn btn-secondary btn-sm" onclick="document.getElementById('team-search-input').value=''; window.dispatchEvent(new Event('input'));">Clear Search</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(member => {
    const isShruti = member.name === "Shruti Biswas";
    const displayRole = isShruti ? "Lead Developer" : member.role || member.designation || "Member";
    const isDevHighlight = isShruti || (member.role && member.role.toLowerCase().includes('developer'));
    const isCore = isShruti ||
      (member.designation && member.designation.toLowerCase().includes('core')) ||
      (member.role && member.role.toLowerCase().includes('core')) ||
      (member.category && member.category.toLowerCase().includes('core'));
    const roleText = [displayRole, member.designation, member.category].filter(Boolean).join(" ").toLowerCase();
    const rolePriorityClass = /\b(president|convener|director|founder|patron|chair)\b/.test(roleText)
      ? "role-priority-leadership"
      : /\b(lead|developer|organizer|manager|coordinator)\b/.test(roleText)
        ? "role-priority-lead"
        : isCore
          ? "role-priority-core"
          : /\bvolunteer\b/.test(roleText)
            ? "role-priority-volunteer"
            : "role-priority-member";
    const photoUrl = getSafeMemberUrl(member.photo, true);
    const linkedInUrl = getSafeMemberUrl(member.linkedin);
    const githubUrl = getSafeMemberUrl(member.github);
    const photoClass = /^[a-zA-Z0-9 _-]*$/.test(member.photoClass || '') ? member.photoClass || '' : '';
    const bio = CORE_MEMBER_BIO_OVERRIDES[member.name] || member.bio ||
      'Active team member facilitating student innovation, hackathons, and operations at EDC BBIT.';
    return `
      <div class="team-card glass-panel ${rolePriorityClass} ${isDevHighlight ? 'featured-developer' : ''}">
        ${isDevHighlight ? `
          <div class="featured-ribbon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            Lead Developer
          </div>
        ` : (isCore ? `
          <div class="member-role-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            Core Member
          </div>
        ` : `
          <div class="member-role-badge volunteer-badge">Volunteer</div>
        `)}

        <div class="member-header">
          <div class="member-avatar" style="${photoUrl ? '' : `background: ${member.avatarBg || 'linear-gradient(135deg, #18181b, #000000)'}`}">
            ${photoUrl
              ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(member.name)}" class="${photoClass}" onerror="this.onerror=null; this.parentElement.innerText='${escapeHtml(member.initials || getInitials(member.name))}';">`
              : (member.initials || getInitials(member.name))}
          </div>
          <div class="member-title-info">
            <h4 class="member-name">${escapeHtml(member.name)}</h4>
            <span class="member-role">${escapeHtml(displayRole)}</span>
            <span class="member-dept">${escapeHtml(member.department || 'BBIT')} ${member.year ? `• <strong>${escapeHtml(member.year)}</strong>` : ''}</span>
          </div>
        </div>

        <p class="member-bio">${escapeHtml(bio)}</p>

        <div class="member-skills-list">
          ${(member.skills || []).map(skill => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join('')}
        </div>

        <div class="member-card-footer">
          <div class="member-contact-wrap">
            ${member.contact ? `
              <a href="tel:+91${escapeHtml(member.contact)}" class="member-contact-pill" title="Call ${escapeHtml(member.name)}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                +91 ${escapeHtml(member.contact)}
              </a>
            ` : `<span style="font-size: 0.78rem; color: var(--text-dim); text-transform: uppercase; font-weight: 600;">${escapeHtml(member.designation || 'Member')}</span>`}
          </div>
          <div class="member-socials">
            ${linkedInUrl ? `
              <a href="${escapeHtml(linkedInUrl)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="LinkedIn Profile" aria-label="LinkedIn Profile">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.57a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z"/></svg>
              </a>
            ` : ''}
            ${githubUrl ? `
              <a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="GitHub" aria-label="GitHub Profile">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
              </a>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getSafeMemberUrl(value, allowRelative = false) {
  if (typeof value !== "string" || !value.trim()) return "";
  const url = value.trim();

  if (allowRelative && /^(\/|\.\/|assets\/)/i.test(url) && !url.startsWith("//")) {
    return url;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : "";
  } catch {
    return "";
  }
}

function isFormerMember(member) {
  return member && (
    member.status === "former" ||
    (typeof member.category === "string" && /\bformer\b/i.test(member.category))
  );
}

/**
 * Alumni Filters & Search
 */
function initAlumniFilters() {
  const filterBtns = document.querySelectorAll('.alumni-filter-btn');
  const searchInput = document.getElementById('alumni-search-input');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeAlumniFilter = btn.dataset.filter;
      renderAlumni();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.alumniSearchQuery = e.target.value.toLowerCase().trim();
      renderAlumni();
    });
  }
}

/**
 * Render Alumni & Founding Pioneers Directory
 */
function renderAlumni() {
  const grid = document.getElementById('alumni-grid');
  if (!grid) return;

  const alumni = (state.alumniMembers || []).filter(member => !window.EDCBackend.isPastVolunteerMember(member));
  const counts = {
    all: alumni.length,
    governing: alumni.filter(member => member.category && member.category.includes('governing')).length,
    core: alumni.filter(member => member.category && member.category.includes('core')).length
  };
  document.querySelectorAll('.alumni-filter-btn').forEach(button => {
    const labels = {
      all: `All Pioneers (${counts.all})`,
      governing: `Governing Patron (${counts.governing})`,
      core: `Former Core (${counts.core})`
    };
    if (labels[button.dataset.filter]) button.textContent = labels[button.dataset.filter];
  });
  const filtered = alumni.filter(member => {
    const filter = (state.activeAlumniFilter || 'all').toLowerCase();
    let matchesFilter = false;

    if (filter === 'all') {
      matchesFilter = true;
    } else if (filter === 'governing') {
      matchesFilter = member.category && member.category.includes('governing');
    } else if (filter === 'core') {
      matchesFilter = member.category && member.category.includes('core');
    } else {
      matchesFilter = true;
    }

    const query = state.alumniSearchQuery;
    const matchesSearch = !query ||
      member.name.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query) ||
      (member.designation && member.designation.toLowerCase().includes(query)) ||
      (member.department && member.department.toLowerCase().includes(query)) ||
      (member.skills && member.skills.some(s => s.toLowerCase().includes(query)));

    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="glass-panel" style="grid-column: 1 / -1; padding: 3rem; text-align: center;">
        <p style="color: var(--text-muted); font-size: 1.1rem; margin-bottom: 1rem;">No pioneers found matching your search.</p>
        <button class="btn btn-secondary btn-sm" onclick="document.getElementById('alumni-search-input').value=''; window.dispatchEvent(new Event('input'));">Clear Search</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(member => {
    const isPatron = member.category && member.category.includes('governing');
    const isCore = member.category && member.category.includes('core');
    const rolePriorityClass = isPatron
      ? "role-priority-leadership"
      : isCore
        ? "role-priority-core"
        : "role-priority-member";

    return `
      <div class="team-card glass-panel ${rolePriorityClass} ${isPatron ? 'featured-patron' : ''}">
        <div class="member-role-badge ${isPatron ? 'patron-badge' : (isCore ? 'alumni-core-badge' : 'volunteer-badge')}">
          ${escapeHtml(member.badge || 'Pioneer')}
        </div>

        <div class="member-header">
          <div class="member-avatar">
            <img src="${escapeHtml(getSafeMemberUrl(member.photo, true))}" alt="${escapeHtml(member.name)}" loading="lazy" onerror="this.onerror=null; this.parentElement.innerText='${getInitials(member.name)}';">
          </div>
          <div class="member-title-info">
            <h4 class="member-name">${escapeHtml(member.name)}</h4>
            <span class="member-role">${escapeHtml(member.role)}</span>
            <span class="member-dept">${escapeHtml(member.department || 'BBIT Alumni')}</span>
          </div>
        </div>

        <p class="member-bio">${escapeHtml(member.bio || 'Founding contributor who helped establish the entrepreneurial culture at EDC BBIT.')}</p>

        <div class="member-skills-list">
          ${(member.skills || []).map(skill => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join('')}
        </div>

        <div class="member-card-footer">
          <div class="member-contact-wrap">
            <span class="alumni-era-pill">${member.formerMemberSince ? `Former Member · ${escapeHtml(member.formerMemberSince)}` : '🏛️ Founding Era'}</span>
          </div>
          <div class="member-socials">
            ${member.linkedin ? `
              <a href="${escapeHtml(member.linkedin)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="LinkedIn Profile" aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.57a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z"/></svg>
              </a>
            ` : ''}
            ${member.github ? `
              <a href="${escapeHtml(member.github)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="GitHub Profile" aria-label="GitHub">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
              </a>
            ` : ''}
            ${member.officialUrl ? `
              <a href="${escapeHtml(member.officialUrl)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="Institution Profile" aria-label="Official BBIT Profile">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Student Join EDC Form Handling
 */
function initStudentJoinForm() {
  const form = document.getElementById('student-join-form');
  const resultCard = document.getElementById('membership-pass-result');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('student-name').value.trim();
      const email = document.getElementById('student-email').value.trim();
      const phone = document.getElementById('student-phone').value.trim();
      const roll = document.getElementById('student-roll').value.trim();
      const dept = document.getElementById('student-dept').value;
      const year = document.getElementById('student-year').value;
      const interests = Array.from(form.querySelectorAll('input[name="interests"]:checked'))
        .map((input) => input.value);
      const reason = document.getElementById('student-why').value.trim();
      const idea = document.getElementById('student-idea').value.trim();

      if (!name || !roll) {
        showToast('Please enter your name and college roll number.', 'error');
        return;
      }

      const passId = 'EDC-PASS-' + Math.floor(100000 + Math.random() * 900000);
      const appData = {
        id: crypto.randomUUID ? crypto.randomUUID() : `application-${Date.now()}`,
        pass_id: passId,
        name,
        email,
        phone,
        roll,
        dept,
        year,
        interests,
        reason,
        idea,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        status: 'Pending'
      };
      try {
        const { date: submittedDate, ...requestRecord } = appData;
        await window.EDCBackend.submitJoinRequest(requestRecord);
      } catch (error) {
        console.error('Could not submit the student application:', error);
        showToast(error.message || 'Could not submit your application. Please try again.', 'error');
        return;
      }
      state.studentApplications = [...state.studentApplications, appData];

      if (resultCard) {
        resultCard.hidden = false;
        resultCard.innerHTML = `
          <section class="membership-pass-card membership-pass-confirmation" role="status" aria-labelledby="membership-pass-title">
            <span class="membership-confirmation-icon" aria-hidden="true">✓</span>
            <div class="membership-confirmation-copy">
              <h3 id="membership-pass-title">Your application to join EDC BBIT was submitted successfully.</h3>
              <p>Your membership request is pending review.</p>
              <p class="membership-email-status" aria-live="polite">Sending your ID pass to your email…</p>
            </div>
            <span class="pass-badge">Pending review</span>
            <div hidden aria-hidden="true"><span id="pass-id"></span><span id="pass-name"></span><span id="pass-roll"></span><span id="pass-dept"></span><span id="pass-interest"></span><span id="pass-date"></span></div>
          </section>
        `;

        document.getElementById('pass-id').textContent = appData.pass_id;
        document.getElementById('pass-name').textContent = appData.name;
        document.getElementById('pass-roll').textContent = appData.roll;
        document.getElementById('pass-dept').textContent = `${appData.dept} • ${appData.year}`;
        document.getElementById('pass-interest').textContent = appData.interests.join(', ') || 'Not specified';
        document.getElementById('pass-date').textContent = appData.date;
      }

      // Send the generated pass ID to the student's email via EmailJS
      sendPassEmail(appData);

      form.reset();
      form.hidden = true;
      if (resultCard) resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

/**
 * Send the generated EDC pass ID to the student's email using EmailJS.
 * Configure with your own service ID / template ID / public key.
 */
function sendPassEmail(appData) {
  if (typeof emailjs === 'undefined') {
    console.warn('EmailJS not loaded — pass ID email not sent.');
    setMembershipEmailStatus('We could not send your ID pass email. Please contact EDC BBIT for help.', true);
    return;
  }

  const SERVICE_ID = 'service_duwy83u';
  const TEMPLATE_ID = 'template_hdqztri';
  const PUBLIC_KEY = 'u7VnufUxS_Ygi10i6';
  const OFFICIAL_EMAIL = 'edcell.bbit@gmail.com';

  emailjs.send(SERVICE_ID, TEMPLATE_ID, {
    to_email: appData.email,
    to_name: appData.name,
    from_email: OFFICIAL_EMAIL,
    from_name: 'EDC BBIT',
    reply_to: OFFICIAL_EMAIL,
    pass_id: appData.pass_id,
    pass_date: appData.date,
    roll_number: appData.roll,
    dept_year: `${appData.dept} • ${appData.year}`
  }, PUBLIC_KEY)
    .then(() => {
      console.log('Pass ID email sent successfully to', appData.email);
      setMembershipEmailStatus('Check your email for your ID pass.');
    })
    .catch((error) => {
      console.error('Failed to send pass ID email:', error);
      setMembershipEmailStatus(`We could not send your ID pass email. Please contact EDC BBIT at ${OFFICIAL_EMAIL}.`, true);
    });
}

function setMembershipEmailStatus(text, isError = false) {
  const status = document.querySelector('#membership-pass-result .membership-email-status');
  if (!status) return;
  status.textContent = text;
  status.classList.toggle('is-error', isError);
}

/**
 * FAQ Accordion Behavior
 */
function initFaqAccordion() {
  const details = document.querySelectorAll('.faq-item');
  details.forEach(target => {
    target.addEventListener('toggle', () => {
      if (target.open) {
        details.forEach(other => {
          if (other !== target && other.open) {
            other.open = false;
          }
        });
      }
    });
  });
}

/**
 * Export Team Data as JSON
 */
function exportTeamData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.teamMembers, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "edc_bbit_team_directory.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast('Team directory exported successfully.', 'success');
}

/**
 * Toast Notification System
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : (type === 'error' ? '⚠️' : 'ℹ️')}</span>
    <div>${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s forwards ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/**
 * Utility Helpers
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  if (!name) return 'ED';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getIconSvg(iconName) {
  switch (iconName) {
    case 'users':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>';
    case 'rocket':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4.5c1.45-1.47 4.5-2 4.5-2"></path><path d="M15 12v5s3.03-.55 4.5-2c1.47-1.45 2-4.5 2-4.5"></path></svg>';
    case 'code':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>';
    case 'cpu':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>';
    case 'globe':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';
    case 'trending-up':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>';
    case 'zap':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>';
    default:
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle></svg>';
  }
}
