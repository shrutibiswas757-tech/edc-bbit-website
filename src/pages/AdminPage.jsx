import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOMEPAGE_DEFAULTS, INITIAL_EDC_DATA } from '../data/edcData';
import BASE_SPEAKER_PROFILES from '../data/speakerProfiles.json';
import {
  configured,
  deleteContactMessage,
  isFormerMember,
  isPastVolunteerMember,
  loadCalendarEvents,
  loadContactMessages,
  loadContent,
  loadJoinRequests,
  saveCalendarEvents,
  saveContent,
  supabase,
  updateJoinRequestStatus,
} from '../lib/supabase';
import { validateWebUrl } from '../lib/url';
import '../styles/admin.css';

const TABS = [
  { id: 'members-panel', label: 'Core members' },
  { id: 'speakers-panel', label: 'Speakers' },
  { id: 'events-panel', label: 'Events' },
  { id: 'calendar-panel', label: 'Event calendar' },
  { id: 'applications-panel', label: 'Join requests' },
  { id: 'messages-panel', label: 'Messages' },
  { id: 'stats-panel', label: 'Homepage stats' },
  { id: 'initiatives-panel', label: 'Initiatives' },
  { id: 'homepage-panel', label: 'Homepage text' },
];

const EMPTY_MEMBER_FORM = {
  editId: '',
  name: '',
  role: '',
  department: '',
  year: '',
  category: '',
  photo: '',
  linkedin: '',
  github: '',
  skills: '',
  contact: '',
  bio: '',
};

const EMPTY_EVENT_FORM = {
  editId: '',
  title: '',
  badge: '',
  status: '',
  date: '',
  venue: '',
  category: 'competitions',
  coverImage: '',
  stats: '',
  description: '',
  gallery: '',
  highlights: '',
  attendanceUrl: '',
  mediaUrl: '',
  feedbackUrl: '',
  speakerName: '',
  speakerRole: '',
  speakerCredentials: '',
};

const EMPTY_SPEAKER_FORM = {
  editId: '',
  name: '',
  role: '',
  badge: 'Speaker',
  image: '',
  event: '',
  bio: '',
};

const DEFAULT_SPEAKER_BADGE = 'Speaker';

const EMPTY_CALENDAR_FORM = {
  editId: '',
  title: '',
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
  venue: '',
  category: 'competitions',
  description: '',
  published: true,
};

function isAdminUser(user) {
  return Boolean(user && user.app_metadata && user.app_metadata.role === 'admin');
}

// Speakers saved through the admin portal live in site_content under 'speakers'.
// Before the first save, the curated data/speakerProfiles.json list is shown.
function fromStoredSpeakers(stored) {
  if (!Array.isArray(stored)) {
    return BASE_SPEAKER_PROFILES.map((person, index) => ({
      ...person,
      id: `profile-${index}-${String(person.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}`,
    }));
  }
  return stored.map((person, index) => ({
    ...person,
    id: person.id || `speaker-${index}`,
  }));
}

function isPermanentMember(member) {
  const roleText = `${member.role || ''} ${member.designation || ''} ${member.category || ''}`;
  return /\b(core|permanent|lead developer)\b/i.test(roleText);
}

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('members-panel');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginMsg, setLoginMsg] = useState({ text: '', type: '' });

  // Members state
  const [members, setMembers] = useState([]);
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER_FORM);
  const [membersMsg, setMembersMsg] = useState({ text: '', type: '' });
  const memberFormRef = useRef(null);

  // Speakers state
  const [speakers, setSpeakers] = useState([]);
  const [speakerForm, setSpeakerForm] = useState(EMPTY_SPEAKER_FORM);
  const [speakersMsg, setSpeakersMsg] = useState({ text: '', type: '' });
  const speakerFormRef = useRef(null);

  // Events state
  const [events, setEvents] = useState([]);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [eventsMsg, setEventsMsg] = useState({ text: '', type: '' });
  const [eventsSaveMsg, setEventsSaveMsg] = useState({ text: '', type: '' });
  const eventFormRef = useRef(null);

  // Calendar state
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [calendarForm, setCalendarForm] = useState(EMPTY_CALENDAR_FORM);
  const [calendarMsg, setCalendarMsg] = useState({ text: '', type: '' });
  const calendarFormRef = useRef(null);

  // Join requests & contact messages
  const [joinRequests, setJoinRequests] = useState([]);
  const [joinReqMsg, setJoinReqMsg] = useState({ text: '', type: '' });
  const [contactMessages, setContactMessages] = useState([]);
  const [contactStatusMsg, setContactStatusMsg] = useState({ text: '', type: '' });

  // JSON editors
  const [statsJson, setStatsJson] = useState('');
  const [statsMsg, setStatsMsg] = useState({ text: '', type: '' });
  const [initiativesJson, setInitiativesJson] = useState('');
  const [initiativesMsg, setInitiativesMsg] = useState({ text: '', type: '' });
  const [homepageJson, setHomepageJson] = useState('');
  const [homepageMsg, setHomepageMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    document.body.className = 'admin-page';
    document.title = 'Admin Portal | EDC BBIT';
    return () => {
      document.body.className = '';
    };
  }, []);

  const loadWorkflows = useCallback(async () => {
    const [calResult, reqResult, msgResult] = await Promise.allSettled([
      loadCalendarEvents(true),
      loadJoinRequests(true),
      loadContactMessages(),
    ]);

    if (calResult.status === 'fulfilled') {
      setCalendarEvents(calResult.value);
      setCalendarMsg({ text: '', type: '' });
    } else {
      setCalendarEvents([]);
      const err = calResult.reason;
      const missingTable = /calendar_events|schema cache|PGRST205/i.test(
        `${err?.code || ''} ${err?.message || ''}`
      );
      setCalendarMsg({
        text: missingTable
          ? 'The event calendar table is missing in Supabase. Run supabase/setup.sql in the Supabase SQL Editor, then reload this page.'
          : `Calendar events could not be loaded: ${err?.message}`,
        type: 'error',
      });
    }

    if (reqResult.status === 'fulfilled') {
      setJoinRequests(reqResult.value);
      setJoinReqMsg({ text: '', type: '' });
    } else {
      setJoinReqMsg({
        text: `Join requests could not be loaded: ${reqResult.reason?.message}`,
        type: 'error',
      });
    }

    if (msgResult.status === 'fulfilled') {
      setContactMessages(msgResult.value);
      setContactStatusMsg({ text: '', type: '' });
    } else {
      setContactStatusMsg({
        text: `Messages could not be loaded: ${msgResult.reason?.message}`,
        type: 'error',
      });
    }
  }, []);

  const loadDashboardContent = useCallback(async () => {
    const loaded = await loadContent({ includePastVolunteers: true });

    setEvents(Array.isArray(loaded.events) ? loaded.events : INITIAL_EDC_DATA.events);
    setStatsJson(JSON.stringify(loaded.stats || INITIAL_EDC_DATA.stats, null, 2));
    setInitiativesJson(
      JSON.stringify(loaded.initiatives || INITIAL_EDC_DATA.initiatives, null, 2)
    );
    setHomepageJson(
      JSON.stringify({ ...HOMEPAGE_DEFAULTS, ...(loaded.homepage || {}) }, null, 2)
    );

    setSpeakers(fromStoredSpeakers(loaded.speakers));

    const storedMembers = Array.isArray(loaded.members) ? loaded.members : null;
    const cleanedMembers = storedMembers
      ? storedMembers.filter((m) => !isPastVolunteerMember(m))
      : [...INITIAL_EDC_DATA.coreMembers];

    const removedCount = storedMembers ? storedMembers.length - cleanedMembers.length : 0;
    if (removedCount > 0) {
      await saveContent('members', cleanedMembers);
      setMembersMsg({
        text: `Removed ${removedCount} Past Volunteer ${
          removedCount === 1 ? 'member' : 'members'
        } and saved the cleaned roster.`,
        type: 'success',
      });
    }
    setMembers(cleanedMembers);

    await loadWorkflows();
  }, [loadWorkflows]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) {
        setLoginMsg({ text: `Could not restore sign-in: ${error.message}`, type: 'error' });
        return;
      }
      const sessionUser = data.session?.user;
      if (!sessionUser) return;
      if (!isAdminUser(sessionUser)) {
        await supabase.auth.signOut();
        setLoginMsg({
          text: 'This account does not have administrator access.',
          type: 'error',
        });
        return;
      }
      setUser(sessionUser);
      try {
        await loadDashboardContent();
      } catch (err) {
        console.error('Could not load admin content:', err);
        setMembersMsg({ text: `Could not load content: ${err.message}`, type: 'error' });
      }
    })();

    return () => {
      active = false;
    };
  }, [loadDashboardContent]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginMsg({ text: 'Signing in…', type: '' });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoginMsg({ text: error.message, type: 'error' });
      return;
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      setLoginMsg({ text: 'This account does not have administrator access.', type: 'error' });
      return;
    }

    setUser(data.user);
    setLoginMsg({ text: '', type: '' });
    try {
      await loadDashboardContent();
    } catch (err) {
      console.error('Could not load admin content:', err);
      setMembersMsg({ text: `Could not load content: ${err.message}`, type: 'error' });
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMembersMsg({ text: `Could not sign out: ${error.message}`, type: 'error' });
      return;
    }
    setUser(null);
    setPassword('');
  };

  // --- Members Handlers ---
  const handleMemberSubmit = (e) => {
    e.preventDefault();
    try {
      const name = memberForm.name.trim();
      const role = memberForm.role.trim();
      const photo = memberForm.photo.trim();
      const linkedin = memberForm.linkedin.trim();
      const github = memberForm.github.trim();

      validateWebUrl(photo, 'Photo URL', true);
      validateWebUrl(linkedin, 'LinkedIn URL');
      validateWebUrl(github, 'GitHub URL');

      const existing = members.find((m) => m.id === memberForm.editId);
      const updated = {
        ...(existing || {}),
        id:
          memberForm.editId ||
          `member-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`,
        name,
        role,
        designation: role,
        department: memberForm.department.trim() || 'Engineering (BBIT)',
        year: memberForm.year.trim(),
        category: memberForm.category.trim() || 'core',
        photo,
        linkedin,
        github,
        skills: memberForm.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        contact: memberForm.contact.trim(),
        bio: memberForm.bio.trim(),
      };

      setMembers((prev) => {
        const idx = prev.findIndex((m) => m.id === updated.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [updated, ...prev];
      });
      setMemberForm(EMPTY_MEMBER_FORM);
      setMembersMsg({
        text: 'Roster changed. Save the roster to publish these changes.',
        type: '',
      });
    } catch (err) {
      setMembersMsg({ text: err.message, type: 'error' });
    }
  };

  const beginMemberEdit = (member) => {
    setMemberForm({
      editId: member.id,
      name: member.name || '',
      role: member.role || member.designation || '',
      department: member.department || '',
      year: member.year || '',
      category: member.category || '',
      photo: member.photo || '',
      linkedin: member.linkedin || '',
      github: member.github || '',
      skills: (member.skills || []).join(', '),
      contact: member.contact || '',
      bio: member.bio || '',
    });
    memberFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const archiveMember = (member) => {
    if (!isPermanentMember(member)) return;
    if (
      !window.confirm(
        `Move ${member.name} to Former Members? Confirm they have passed out before continuing.`
      )
    ) {
      return;
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id
          ? {
              ...m,
              status: 'former',
              category: `${m.category || 'core'} former`.trim(),
              formerMemberSince: new Date().getFullYear(),
              formerPreviousBadge: m.badge || null,
              badge: m.name === 'Shruti Biswas' ? 'Former Lead Developer' : 'Former Core Member',
            }
          : m
      )
    );
    setMembersMsg({
      text: 'Member moved to Former Members. Save the roster to publish this change.',
      type: '',
    });
  };

  const restoreFormerMember = (member) => {
    if (!isFormerMember(member)) return;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== member.id) return m;
        const next = {
          ...m,
          status: 'current',
          category: (m.category || '')
            .replace(/\bformer\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim(),
        };
        delete next.formerMemberSince;
        if (next.formerPreviousBadge) next.badge = next.formerPreviousBadge;
        else delete next.badge;
        delete next.formerPreviousBadge;
        return next;
      })
    );
    setMembersMsg({
      text: 'Member returned to the current roster. Save the roster to publish this change.',
      type: '',
    });
  };

  const saveMembersRoster = async () => {
    if (!user || !isAdminUser(user)) {
      setMembersMsg({
        text: 'Administrator access is required to publish changes.',
        type: 'error',
      });
      return;
    }
    try {
      await saveContent('members', members);
      setMembersMsg({ text: 'Team roster published successfully.', type: 'success' });
    } catch (err) {
      setMembersMsg({ text: `Could not publish roster: ${err.message}`, type: 'error' });
    }
  };

  // --- Speakers Handlers ---
  const handleSpeakerSubmit = (e) => {
    e.preventDefault();
    try {
      const name = speakerForm.name.trim();
      const image = speakerForm.image.trim();
      validateWebUrl(image, 'Photo URL', true);

      const existing = speakers.find((person) => person.id === speakerForm.editId);
      const updated = {
        ...(existing || {}),
        id: speakerForm.editId || createSpeakerId(name),
        name,
        role: speakerForm.role.trim(),
        badge: speakerForm.badge.trim() || DEFAULT_SPEAKER_BADGE,
        image,
        event: speakerForm.event.trim(),
        bio: speakerForm.bio.trim(),
      };

      setSpeakers((prev) => {
        const idx = prev.findIndex((person) => person.id === updated.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [...prev, updated];
      });
      setSpeakerForm(EMPTY_SPEAKER_FORM);
      setSpeakersMsg({
        text: 'Speaker updated in this draft. Save the speakers list to publish the changes.',
        type: '',
      });
    } catch (err) {
      setSpeakersMsg({ text: err.message, type: 'error' });
    }
  };

  const beginSpeakerEdit = (person) => {
    setSpeakerForm({
      editId: person.id,
      name: person.name || '',
      role: person.role || '',
      badge: person.badge || DEFAULT_SPEAKER_BADGE,
      image: person.image || '',
      event: person.event || '',
      bio: person.bio || '',
    });
    speakerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const createSpeakerId = (name) => {
    const base = `speaker-${
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'new'
    }`;
    let id = base;
    let suffix = 2;
    while (speakers.some((person) => person.id === id)) {
      id = `${base}-${suffix++}`;
    }
    return id;
  };

  const saveSpeakersList = async () => {
    if (!user || !isAdminUser(user)) {
      setSpeakersMsg({
        text: 'Administrator access is required to publish changes.',
        type: 'error',
      });
      return;
    }
    try {
      await saveContent('speakers', speakers);
      setSpeakersMsg({ text: 'Speakers published successfully.', type: 'success' });
    } catch (err) {
      setSpeakersMsg({ text: `Could not publish speakers: ${err.message}`, type: 'error' });
    }
  };

  // --- Events Handlers ---
  const createEventId = (title) => {
    const base = `event-${
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'new'
    }`;
    let id = base;
    let suffix = 2;
    while (events.some((evt) => evt.id === id)) {
      id = `${base}-${suffix++}`;
    }
    return id;
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();
    try {
      const title = eventForm.title.trim();
      const coverImage = eventForm.coverImage.trim();
      const gallery = eventForm.gallery
        .split(/\r?\n/)
        .map((img) => img.trim())
        .filter(Boolean);
      const category = eventForm.category;
      const categoryLabels = {
        competitions: 'Competitions & Hackathons',
        workshops: 'Workshops & Masterclasses',
        outreach: 'Outreach & STEM',
      };

      validateWebUrl(coverImage, 'Cover image URL', true);
      gallery.forEach((img, idx) => validateWebUrl(img, `Gallery image URL ${idx + 1}`, true));

      const existing = events.find((evt) => evt.id === eventForm.editId);
      const links = { ...(existing?.links || {}) };
      const linkFields = [
        ['attendance', eventForm.attendanceUrl.trim()],
        ['media', eventForm.mediaUrl.trim()],
        ['feedback', eventForm.feedbackUrl.trim()],
      ];
      linkFields.forEach(([key, val]) => {
        validateWebUrl(val, `${key} URL`);
        if (val) links[key] = val;
        else delete links[key];
      });

      const updated = {
        ...(existing || {}),
        id: eventForm.editId || createEventId(title),
        title,
        badge: eventForm.badge.trim() || 'Official Event',
        status: eventForm.status.trim() || 'Upcoming Event',
        date: eventForm.date.trim(),
        venue: eventForm.venue.trim(),
        category,
        categoryLabel: categoryLabels[category],
        coverImage,
        gallery: gallery.length ? gallery : [coverImage],
        description: eventForm.description.trim(),
        stats: eventForm.stats.trim(),
        highlights: eventForm.highlights
          .split(/\r?\n/)
          .map((h) => h.trim())
          .filter(Boolean),
        links,
      };

      const speakerName = eventForm.speakerName.trim();
      if (speakerName) {
        updated.speaker = {
          name: speakerName,
          role: eventForm.speakerRole.trim(),
          credentials: eventForm.speakerCredentials.trim(),
        };
      } else {
        delete updated.speaker;
      }

      setEvents((prev) => {
        const idx = prev.findIndex((evt) => evt.id === updated.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [updated, ...prev];
      });
      setEventForm(EMPTY_EVENT_FORM);
      setEventsMsg({
        text: 'Event updated in this draft. Save events to publish the changes.',
        type: '',
      });
    } catch (err) {
      setEventsMsg({ text: err.message, type: 'error' });
    }
  };

  const beginEventEdit = (evt) => {
    setEventForm({
      editId: evt.id,
      title: evt.title || '',
      badge: evt.badge || '',
      status: evt.status || '',
      date: evt.date || '',
      venue: evt.venue || '',
      category: evt.category || 'competitions',
      coverImage: evt.coverImage || '',
      stats: evt.stats || '',
      description: evt.description || '',
      gallery: (evt.gallery || []).join('\n'),
      highlights: (evt.highlights || []).join('\n'),
      attendanceUrl: evt.links?.attendance || '',
      mediaUrl: evt.links?.media || '',
      feedbackUrl: evt.links?.feedback || '',
      speakerName: evt.speaker?.name || '',
      speakerRole: evt.speaker?.role || '',
      speakerCredentials: evt.speaker?.credentials || '',
    });
    eventFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const saveEventsList = async () => {
    if (!user || !isAdminUser(user)) {
      setEventsSaveMsg({
        text: 'Administrator access is required to publish changes.',
        type: 'error',
      });
      return;
    }
    try {
      await saveContent('events', events);
      setEventsSaveMsg({ text: 'Events published successfully.', type: 'success' });
      setEventsMsg({ text: '', type: '' });
    } catch (err) {
      setEventsSaveMsg({ text: `Could not publish events: ${err.message}`, type: 'error' });
    }
  };

  // --- Calendar Handlers ---
  const handleCalendarSubmit = async (e) => {
    e.preventDefault();
    const record = {
      id:
        calendarForm.editId ||
        `cal-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      title: calendarForm.title.trim(),
      startDate: calendarForm.startDate,
      startTime: calendarForm.startTime,
      endDate: calendarForm.endDate || calendarForm.startDate,
      endTime: calendarForm.endTime || '23:59',
      venue: calendarForm.venue.trim(),
      description: calendarForm.description.trim(),
      category: calendarForm.category,
      published: calendarForm.published,
    };

    const next = calendarForm.editId
      ? calendarEvents.map((item) => (item.id === calendarForm.editId ? record : item))
      : [...calendarEvents, record];

    try {
      await saveCalendarEvents(next);
      setCalendarEvents(next);
      setCalendarForm(EMPTY_CALENDAR_FORM);
      setCalendarMsg({ text: 'Calendar saved and published.', type: 'success' });
    } catch (err) {
      setCalendarMsg({ text: err.message, type: 'error' });
    }
  };

  const togglePublishCalendar = async (id) => {
    const next = calendarEvents.map((item) =>
      item.id === id ? { ...item, published: item.published === false } : item
    );
    try {
      await saveCalendarEvents(next);
      setCalendarEvents(next);
      setCalendarMsg({ text: 'Publication status updated.', type: 'success' });
    } catch (err) {
      setCalendarMsg({ text: err.message, type: 'error' });
    }
  };

  const deleteCalendarItem = async (id) => {
    const next = calendarEvents.filter((item) => item.id !== id);
    try {
      await saveCalendarEvents(next);
      setCalendarEvents(next);
      setCalendarMsg({ text: 'Event deleted.', type: 'success' });
    } catch (err) {
      setCalendarMsg({ text: err.message, type: 'error' });
    }
  };

  // --- Join Requests & Messages ---
  const handleRequestStatus = async (id, status) => {
    try {
      await updateJoinRequestStatus(id, status);
      const updated = await loadJoinRequests(true);
      setJoinRequests(updated);
      setJoinReqMsg({ text: `Request ${status.toLowerCase()}.`, type: 'success' });
    } catch (err) {
      setJoinReqMsg({ text: err.message, type: 'error' });
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await deleteContactMessage(id);
      const updated = await loadContactMessages();
      setContactMessages(updated);
      setContactStatusMsg({ text: 'Message deleted.', type: 'success' });
    } catch (err) {
      setContactStatusMsg({ text: err.message, type: 'error' });
    }
  };

  // --- JSON Editors ---
  const publishJsonContent = async (key, rawText, setMsg) => {
    if (!user || !isAdminUser(user)) {
      setMsg({ text: 'Administrator access is required to publish changes.', type: 'error' });
      return;
    }
    try {
      const value = JSON.parse(rawText);
      const valid =
        key === 'homepage'
          ? value && typeof value === 'object' && !Array.isArray(value)
          : Array.isArray(value);
      if (!valid) {
        throw new Error(
          key === 'homepage'
            ? 'Homepage content must be a JSON object.'
            : 'This section must be a JSON array.'
        );
      }
      await saveContent(key, value);
      setMsg({ text: 'Published successfully.', type: 'success' });
    } catch (err) {
      setMsg({ text: `Could not publish: ${err.message}`, type: 'error' });
    }
  };

  const currentMembersList = members.filter((m) => !isFormerMember(m));
  const formerMembersList = members.filter(isFormerMember);

  return (
    <main className="admin-shell">
      {!user ? (
        <section id="admin-login" className="admin-login" aria-labelledby="admin-title">
          <Link to="/" className="admin-eyebrow">
            ← Back to EDC BBIT
          </Link>
          <h1 id="admin-title">Admin portal</h1>
          <p className="admin-eyebrow">
            Sign in with the administrator account provided through Supabase.
          </p>
          {!configured && (
            <p id="config-notice" className="admin-message error" role="status">
              Backend setup required: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local
              (or deployment secrets), then run supabase/setup.sql.
            </p>
          )}
          <form id="admin-login-form" className="admin-form" onSubmit={handleLogin}>
            <label htmlFor="admin-email">
              Admin ID (email)
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label htmlFor="admin-password">
              Password
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={!configured}>
              Sign in
            </button>
          </form>
          {loginMsg.text && (
            <p
              id="login-message"
              className={`admin-message${loginMsg.type ? ` ${loginMsg.type}` : ''}`}
              role="alert"
            >
              {loginMsg.text}
            </p>
          )}
        </section>
      ) : (
        <section id="admin-dashboard" className="admin-dashboard">
          <header className="admin-header">
            <div>
              <p className="admin-eyebrow">EDC BBIT · Content management</p>
              <h1>Website administration</h1>
              <p id="signed-in-as" className="admin-status">
                {user.email || 'Administrator'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link to="/" className="admin-secondary-button" style={{ textDecoration: 'none' }}>
                View site
              </Link>
              <button
                id="admin-logout"
                className="admin-secondary-button"
                type="button"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          </header>

          <nav className="admin-tabs" role="tablist" aria-label="Content sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className="admin-tab"
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* 1. Core Members Panel */}
          {activeTab === 'members-panel' && (
            <section id="members-panel" className="admin-panel admin-content-panel" role="tabpanel">
              <h2>Core members</h2>
              <p className="admin-help">
                Add or update the public team directory. Changes appear on the website after saving.
              </p>
              <form
                ref={memberFormRef}
                id="member-form"
                className="admin-member-form"
                onSubmit={handleMemberSubmit}
              >
                <label>
                  Name{' '}
                  <input
                    required
                    maxLength={100}
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  />
                </label>
                <label>
                  Role / designation{' '}
                  <input
                    required
                    maxLength={100}
                    value={memberForm.role}
                    onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                  />
                </label>
                <label>
                  Department{' '}
                  <input
                    maxLength={120}
                    value={memberForm.department}
                    onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                  />
                </label>
                <label>
                  Year{' '}
                  <input
                    placeholder="e.g. 2nd Year"
                    maxLength={40}
                    value={memberForm.year}
                    onChange={(e) => setMemberForm({ ...memberForm, year: e.target.value })}
                  />
                </label>
                <label>
                  Category{' '}
                  <input
                    placeholder="e.g. core 2nd"
                    maxLength={60}
                    value={memberForm.category}
                    onChange={(e) => setMemberForm({ ...memberForm, category: e.target.value })}
                  />
                </label>
                <label>
                  Photo URL{' '}
                  <input
                    type="text"
                    placeholder="https://... or assets/images/..."
                    value={memberForm.photo}
                    onChange={(e) => setMemberForm({ ...memberForm, photo: e.target.value })}
                  />
                </label>
                <label>
                  LinkedIn URL{' '}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={memberForm.linkedin}
                    onChange={(e) => setMemberForm({ ...memberForm, linkedin: e.target.value })}
                  />
                </label>
                <label>
                  GitHub / portfolio URL{' '}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={memberForm.github}
                    onChange={(e) => setMemberForm({ ...memberForm, github: e.target.value })}
                  />
                </label>
                <label>
                  Skills (comma separated){' '}
                  <input
                    value={memberForm.skills}
                    onChange={(e) => setMemberForm({ ...memberForm, skills: e.target.value })}
                  />
                </label>
                <label>
                  Contact{' '}
                  <input
                    type="tel"
                    value={memberForm.contact}
                    onChange={(e) => setMemberForm({ ...memberForm, contact: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Short bio{' '}
                  <textarea
                    maxLength={600}
                    value={memberForm.bio}
                    onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                  />
                </label>
                <div className="full-width" style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="btn btn-primary btn-sm" type="submit">
                    {memberForm.editId ? 'Update member' : 'Add member'}
                  </button>
                  {memberForm.editId && (
                    <button
                      className="admin-secondary-button"
                      type="button"
                      onClick={() => setMemberForm(EMPTY_MEMBER_FORM)}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-toolbar">
                <h3>Published roster</h3>
                <button
                  id="save-members"
                  className="btn btn-primary btn-sm"
                  type="button"
                  onClick={saveMembersRoster}
                >
                  Save roster to website
                </button>
              </div>

              <h3>Current members</h3>
              <div id="member-list" className="admin-member-list" aria-live="polite">
                {currentMembersList.length === 0 ? (
                  <p className="admin-help">No members in the roster yet.</p>
                ) : (
                  currentMembersList.map((member) => (
                    <div key={member.id} className="admin-member-row">
                      <div>
                        <strong>{member.name}</strong>
                        <span>
                          {member.role || member.designation || 'Member'}
                          {member.year ? ` · ${member.year}` : ''}
                        </span>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => beginMemberEdit(member)}>
                          Edit
                        </button>
                        {isPermanentMember(member) && (
                          <button type="button" onClick={() => archiveMember(member)}>
                            Move to former
                          </button>
                        )}
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setMembers((prev) => prev.filter((m) => m.id !== member.id));
                            setMembersMsg({
                              text: 'Roster changed. Save the roster to publish these changes.',
                              type: '',
                            });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <h3>Former members</h3>
              <p className="admin-help">
                After confirming a permanent member has passed out, move them here. Saving the
                roster publishes them in the Former Members section.
              </p>
              <div id="former-member-list" className="admin-member-list" aria-live="polite">
                {formerMembersList.length === 0 ? (
                  <p className="admin-help">No former core members have been added yet.</p>
                ) : (
                  formerMembersList.map((member) => (
                    <div key={member.id} className="admin-member-row">
                      <div>
                        <strong>{member.name}</strong>
                        <span>
                          {member.role || member.designation || 'Member'}
                          {member.year ? ` · ${member.year}` : ''}
                          {member.formerMemberSince
                            ? ` · Former since ${member.formerMemberSince}`
                            : ''}
                        </span>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => beginMemberEdit(member)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => restoreFormerMember(member)}>
                          Return to current
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setMembers((prev) => prev.filter((m) => m.id !== member.id));
                            setMembersMsg({
                              text: 'Roster changed. Save the roster to publish these changes.',
                              type: '',
                            });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {membersMsg.text && (
                <p
                  id="members-message"
                  className={`admin-message${membersMsg.type ? ` ${membersMsg.type}` : ''}`}
                  role="status"
                >
                  {membersMsg.text}
                </p>
              )}
            </section>
          )}

          {/* Speakers Panel */}
          {activeTab === 'speakers-panel' && (
            <section
              id="speakers-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Speakers</h2>
              <p className="admin-help">
                Add or update the speakers and judges shown in the “Our Speakers” directory on
                the website. Leave the photo URL blank to display initials. Save the speakers
                list to publish changes.
              </p>
              <form
                ref={speakerFormRef}
                id="speaker-form"
                className="admin-member-form"
                onSubmit={handleSpeakerSubmit}
              >
                <label>
                  Name{' '}
                  <input
                    required
                    maxLength={120}
                    value={speakerForm.name}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, name: e.target.value })}
                  />
                </label>
                <label>
                  Role / organisation{' '}
                  <input
                    maxLength={200}
                    placeholder="e.g. Founder & CEO, Acme Labs"
                    value={speakerForm.role}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, role: e.target.value })}
                  />
                </label>
                <label>
                  Label
                  <input
                    placeholder="Speaker, Judge, Director…"
                    maxLength={60}
                    value={speakerForm.badge}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, badge: e.target.value })}
                  />
                </label>
                <label>
                  Photo URL{' '}
                  <input
                    type="text"
                    placeholder="https://... or assets/images/speakers/..."
                    value={speakerForm.image}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, image: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Event / session details{' '}
                  <input
                    maxLength={220}
                    placeholder="e.g. Startup Bootcamp · 12 March 2027 · 2:00 PM · BBIT Auditorium"
                    value={speakerForm.event}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, event: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Short bio{' '}
                  <textarea
                    maxLength={600}
                    value={speakerForm.bio}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, bio: e.target.value })}
                  />
                </label>
                <div className="full-width" style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="btn btn-primary btn-sm" type="submit">
                    {speakerForm.editId ? 'Update speaker' : 'Add speaker'}
                  </button>
                  {speakerForm.editId && (
                    <button
                      className="admin-secondary-button"
                      type="button"
                      onClick={() => setSpeakerForm(EMPTY_SPEAKER_FORM)}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-toolbar">
                <h3>Speaker directory</h3>
                <button
                  id="save-speakers"
                  className="btn btn-primary btn-sm"
                  type="button"
                  onClick={saveSpeakersList}
                >
                  Save speakers to website
                </button>
              </div>
              <div id="speaker-list" className="admin-member-list" aria-live="polite">
                {speakers.length === 0 ? (
                  <p className="admin-help">No speakers have been added yet.</p>
                ) : (
                  speakers.map((person) => (
                    <div key={person.id} className="admin-member-row">
                      <div>
                        <strong>{person.name}</strong>
                        <span>
                          {person.badge || DEFAULT_SPEAKER_BADGE}
                          {person.role ? ` · ${person.role}` : ''}
                        </span>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => beginSpeakerEdit(person)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setSpeakers((prev) => prev.filter((item) => item.id !== person.id));
                            setSpeakersMsg({
                              text: 'Speaker removed from this draft. Save the speakers list to publish the change.',
                              type: '',
                            });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {speakersMsg.text && (
                <p
                  id="speakers-message"
                  className={`admin-message${speakersMsg.type ? ` ${speakersMsg.type}` : ''}`}
                  role="status"
                >
                  {speakersMsg.text}
                </p>
              )}
            </section>
          )}

          {/* 2. Events Panel */}
          {activeTab === 'events-panel' && (
            <section id="events-panel" className="admin-panel admin-content-panel" role="tabpanel">
              <h2>Events</h2>
              <p className="admin-help">
                Add or update event details using the form. Use one image URL per line for the
                gallery and one highlight per line. Save the event list to publish changes.
              </p>
              <form
                ref={eventFormRef}
                id="event-form"
                className="admin-member-form"
                onSubmit={handleEventSubmit}
              >
                <label>
                  Event title{' '}
                  <input
                    required
                    maxLength={180}
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  />
                </label>
                <label>
                  Badge{' '}
                  <input
                    placeholder="e.g. Flagship Hackathon"
                    maxLength={80}
                    value={eventForm.badge}
                    onChange={(e) => setEventForm({ ...eventForm, badge: e.target.value })}
                  />
                </label>
                <label>
                  Status{' '}
                  <input
                    placeholder="e.g. Upcoming Event"
                    maxLength={80}
                    value={eventForm.status}
                    onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })}
                  />
                </label>
                <label>
                  Date and time{' '}
                  <input
                    required
                    maxLength={120}
                    placeholder="e.g. 15 March 2027, 10:00 AM"
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  />
                </label>
                <label>
                  Venue{' '}
                  <input
                    required
                    maxLength={180}
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  />
                </label>
                <label>
                  Category
                  <select
                    required
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                  >
                    <option value="competitions">Competitions &amp; Hackathons</option>
                    <option value="workshops">Workshops &amp; Masterclasses</option>
                    <option value="outreach">Outreach &amp; STEM</option>
                  </select>
                </label>
                <label>
                  Cover image URL{' '}
                  <input
                    required
                    placeholder="https://... or assets/images/events/..."
                    value={eventForm.coverImage}
                    onChange={(e) => setEventForm({ ...eventForm, coverImage: e.target.value })}
                  />
                </label>
                <label>
                  Short event stats{' '}
                  <input
                    maxLength={180}
                    placeholder="e.g. 12 teams • 3 workshops"
                    value={eventForm.stats}
                    onChange={(e) => setEventForm({ ...eventForm, stats: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Description{' '}
                  <textarea
                    required
                    maxLength={1200}
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Gallery image URLs{' '}
                  <textarea
                    placeholder="One image URL per line; leave blank to use the cover image"
                    value={eventForm.gallery}
                    onChange={(e) => setEventForm({ ...eventForm, gallery: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Highlights{' '}
                  <textarea
                    placeholder="One highlight per line"
                    value={eventForm.highlights}
                    onChange={(e) => setEventForm({ ...eventForm, highlights: e.target.value })}
                  />
                </label>
                <label>
                  Attendance / report URL{' '}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={eventForm.attendanceUrl}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, attendanceUrl: e.target.value })
                    }
                  />
                </label>
                <label>
                  Media URL{' '}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={eventForm.mediaUrl}
                    onChange={(e) => setEventForm({ ...eventForm, mediaUrl: e.target.value })}
                  />
                </label>
                <label>
                  Feedback URL{' '}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={eventForm.feedbackUrl}
                    onChange={(e) => setEventForm({ ...eventForm, feedbackUrl: e.target.value })}
                  />
                </label>
                <label>
                  Speaker name{' '}
                  <input
                    maxLength={120}
                    value={eventForm.speakerName}
                    onChange={(e) => setEventForm({ ...eventForm, speakerName: e.target.value })}
                  />
                </label>
                <label>
                  Speaker role{' '}
                  <input
                    maxLength={180}
                    value={eventForm.speakerRole}
                    onChange={(e) => setEventForm({ ...eventForm, speakerRole: e.target.value })}
                  />
                </label>
                <label className="full-width">
                  Speaker credentials{' '}
                  <textarea
                    maxLength={500}
                    value={eventForm.speakerCredentials}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, speakerCredentials: e.target.value })
                    }
                  />
                </label>
                <div className="full-width" style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="btn btn-primary btn-sm" type="submit">
                    {eventForm.editId ? 'Update event' : 'Add event'}
                  </button>
                  {eventForm.editId && (
                    <button
                      className="admin-secondary-button"
                      type="button"
                      onClick={() => setEventForm(EMPTY_EVENT_FORM)}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
                {eventsMsg.text && (
                  <p
                    id="events-message"
                    className={`admin-message full-width${
                      eventsMsg.type ? ` ${eventsMsg.type}` : ''
                    }`}
                    role="status"
                  >
                    {eventsMsg.text}
                  </p>
                )}
              </form>

              <div className="admin-toolbar">
                <h3>Event list</h3>
                <button
                  id="save-events"
                  className="btn btn-primary btn-sm"
                  type="button"
                  onClick={saveEventsList}
                >
                  Save events to website
                </button>
              </div>
              <div id="event-list" className="admin-member-list" aria-live="polite">
                {events.length === 0 ? (
                  <p className="admin-help">No events have been added yet.</p>
                ) : (
                  events.map((evt) => (
                    <div key={evt.id} className="admin-member-row">
                      <div>
                        <strong>{evt.title}</strong>
                        <span>
                          {evt.date} · {evt.venue}
                        </span>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => beginEventEdit(evt)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setEvents((prev) => prev.filter((item) => item.id !== evt.id));
                            setEventsMsg({
                              text: 'Event removed from this draft. Save events to publish the change.',
                              type: '',
                            });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {eventsSaveMsg.text && (
                <p
                  id="events-save-message"
                  className={`admin-message${eventsSaveMsg.type ? ` ${eventsSaveMsg.type}` : ''}`}
                  role="status"
                >
                  {eventsSaveMsg.text}
                </p>
              )}
            </section>
          )}

          {/* 3. Calendar Panel */}
          {activeTab === 'calendar-panel' && (
            <section
              id="calendar-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Event calendar</h2>
              <p className="admin-help">
                Add, edit, publish, or remove notice board events. Past entries are archived
                automatically by date.
              </p>
              <form
                ref={calendarFormRef}
                id="calendar-form"
                className="admin-member-form"
                onSubmit={handleCalendarSubmit}
              >
                <label>
                  Title{' '}
                  <input
                    required
                    maxLength={160}
                    value={calendarForm.title}
                    onChange={(e) => setCalendarForm({ ...calendarForm, title: e.target.value })}
                  />
                </label>
                <label>
                  Start date{' '}
                  <input
                    type="date"
                    required
                    value={calendarForm.startDate}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, startDate: e.target.value })
                    }
                  />
                </label>
                <label>
                  Start time{' '}
                  <input
                    type="time"
                    required
                    value={calendarForm.startTime}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, startTime: e.target.value })
                    }
                  />
                </label>
                <label>
                  End date{' '}
                  <input
                    type="date"
                    value={calendarForm.endDate}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, endDate: e.target.value })
                    }
                  />
                </label>
                <label>
                  End time{' '}
                  <input
                    type="time"
                    value={calendarForm.endTime}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, endTime: e.target.value })
                    }
                  />
                </label>
                <label>
                  Venue{' '}
                  <input
                    required
                    maxLength={160}
                    value={calendarForm.venue}
                    onChange={(e) => setCalendarForm({ ...calendarForm, venue: e.target.value })}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={calendarForm.category}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, category: e.target.value })
                    }
                  >
                    <option value="competitions">Competitions &amp; Hackathons</option>
                    <option value="workshops">Workshops &amp; Masterclasses</option>
                    <option value="outreach">Outreach &amp; STEM</option>
                    <option value="general">General</option>
                  </select>
                </label>
                <label className="full-width">
                  Short description{' '}
                  <textarea
                    required
                    maxLength={500}
                    value={calendarForm.description}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, description: e.target.value })
                    }
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={calendarForm.published}
                    onChange={(e) =>
                      setCalendarForm({ ...calendarForm, published: e.target.checked })
                    }
                  />{' '}
                  Published
                </label>
                <div className="full-width" style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="btn btn-primary btn-sm" type="submit">
                    Save event
                  </button>
                  {calendarForm.editId && (
                    <button
                      type="button"
                      className="admin-secondary-button"
                      onClick={() => setCalendarForm(EMPTY_CALENDAR_FORM)}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
                {calendarMsg.text && (
                  <p
                    id="calendar-message"
                    className={`admin-message full-width${
                      calendarMsg.type ? ` ${calendarMsg.type}` : ''
                    }`}
                    role="status"
                  >
                    {calendarMsg.text}
                  </p>
                )}
              </form>

              <div id="calendar-admin-list" className="admin-member-list">
                {calendarEvents.length === 0 ? (
                  <p className="admin-help">No calendar events yet.</p>
                ) : (
                  calendarEvents.map((evt) => (
                    <article key={evt.id} className="admin-member-row">
                      <div>
                        <strong>{evt.title}</strong>
                        <span>
                          {evt.startDate} · {evt.startTime} · {evt.venue} ·{' '}
                          {evt.published === false ? 'Unpublished' : 'Published'}
                        </span>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => {
                            setCalendarForm({
                              editId: evt.id,
                              title: evt.title,
                              startDate: evt.startDate,
                              startTime: evt.startTime,
                              endDate: evt.endDate,
                              endTime: evt.endTime,
                              venue: evt.venue,
                              category: evt.category || 'general',
                              description: evt.description,
                              published: evt.published !== false,
                            });
                            calendarFormRef.current?.scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => togglePublishCalendar(evt.id)}>
                          {evt.published === false ? 'Publish' : 'Unpublish'}
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => deleteCalendarItem(evt.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          )}

          {/* 4. Join Requests Panel */}
          {activeTab === 'applications-panel' && (
            <section
              id="applications-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Student join requests</h2>
              <p className="admin-help">
                Review applications. Only approved students appear in the public member directory.
              </p>
              <div id="join-request-list" className="admin-member-list" aria-live="polite">
                {joinRequests.length === 0 ? (
                  <p className="admin-help">No join requests yet.</p>
                ) : (
                  joinRequests.map((item) => (
                    <article key={item.id} className="admin-request-card">
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {item.roll} · {item.dept} · {item.year} · {item.pass_id}
                        </span>
                      </div>
                      <span
                        className={`admin-status-badge status-${String(
                          item.status || 'pending'
                        ).toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                      <p>
                        {item.email} · {item.phone}
                      </p>
                      {item.reason && <p>{item.reason}</p>}
                      {item.idea && <p>{item.idea}</p>}
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          disabled={item.status === 'Approved'}
                          onClick={() => handleRequestStatus(item.id, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={item.status === 'Rejected'}
                          onClick={() => handleRequestStatus(item.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
              {joinReqMsg.text && (
                <p
                  id="join-request-message"
                  className={`admin-message${joinReqMsg.type ? ` ${joinReqMsg.type}` : ''}`}
                  role="status"
                >
                  {joinReqMsg.text}
                </p>
              )}
            </section>
          )}

          {/* 5. Messages Panel */}
          {activeTab === 'messages-panel' && (
            <section
              id="messages-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Contact messages</h2>
              <p className="admin-help">Messages submitted through the website contact form.</p>
              <div id="contact-message-list" className="admin-member-list" aria-live="polite">
                {contactMessages.length === 0 ? (
                  <p className="admin-help">No messages yet.</p>
                ) : (
                  contactMessages.map((item) => (
                    <article key={item.id} className="admin-request-card">
                      <strong>{item.subject || 'Website inquiry'}</strong>
                      <span>
                        {item.name} · {item.email} · {new Date(item.created_at).toLocaleString()}
                      </span>
                      <p>{item.message}</p>
                      <div className="admin-row-actions">
                        <button
                          className="danger"
                          type="button"
                          onClick={() => handleDeleteMessage(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
              {contactStatusMsg.text && (
                <p
                  id="contact-message-status"
                  className={`admin-message${
                    contactStatusMsg.type ? ` ${contactStatusMsg.type}` : ''
                  }`}
                  role="status"
                >
                  {contactStatusMsg.text}
                </p>
              )}
            </section>
          )}

          {/* 6. Stats Panel */}
          {activeTab === 'stats-panel' && (
            <section id="stats-panel" className="admin-panel admin-content-panel" role="tabpanel">
              <h2>Homepage statistics</h2>
              <p className="admin-help">
                Edit the homepage statistics as an array of objects with label, value, and icon
                fields.
              </p>
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  publishJsonContent('stats', statsJson, setStatsMsg);
                }}
              >
                <label htmlFor="editor-stats">Statistics JSON</label>
                <textarea
                  id="editor-stats"
                  spellCheck={false}
                  required
                  value={statsJson}
                  onChange={(e) => setStatsJson(e.target.value)}
                />
                <button className="btn btn-primary btn-sm" type="submit">
                  Publish statistics
                </button>
                {statsMsg.text && (
                  <p
                    className={`admin-message${statsMsg.type ? ` ${statsMsg.type}` : ''}`}
                    role="status"
                  >
                    {statsMsg.text}
                  </p>
                )}
              </form>
            </section>
          )}

          {/* 7. Initiatives Panel */}
          {activeTab === 'initiatives-panel' && (
            <section
              id="initiatives-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Initiatives</h2>
              <p className="admin-help">
                Edit the initiatives as a JSON array. Each item uses title, description, icon, and
                tags.
              </p>
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  publishJsonContent('initiatives', initiativesJson, setInitiativesMsg);
                }}
              >
                <label htmlFor="editor-initiatives">Initiatives JSON</label>
                <textarea
                  id="editor-initiatives"
                  spellCheck={false}
                  required
                  value={initiativesJson}
                  onChange={(e) => setInitiativesJson(e.target.value)}
                />
                <button className="btn btn-primary btn-sm" type="submit">
                  Publish initiatives
                </button>
                {initiativesMsg.text && (
                  <p
                    className={`admin-message${
                      initiativesMsg.type ? ` ${initiativesMsg.type}` : ''
                    }`}
                    role="status"
                  >
                    {initiativesMsg.text}
                  </p>
                )}
              </form>
            </section>
          )}

          {/* 8. Homepage Text Panel */}
          {activeTab === 'homepage-panel' && (
            <section
              id="homepage-panel"
              className="admin-panel admin-content-panel"
              role="tabpanel"
            >
              <h2>Homepage text</h2>
              <p className="admin-help">
                Edit the homepage text fields as a JSON object. Available fields: heroLabel,
                heroTitle, heroDescription, heroHighlights (array), aboutTitle, and
                aboutDescription.
              </p>
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  publishJsonContent('homepage', homepageJson, setHomepageMsg);
                }}
              >
                <label htmlFor="editor-homepage">Homepage JSON</label>
                <textarea
                  id="editor-homepage"
                  spellCheck={false}
                  required
                  value={homepageJson}
                  onChange={(e) => setHomepageJson(e.target.value)}
                />
                <button className="btn btn-primary btn-sm" type="submit">
                  Publish homepage text
                </button>
                {homepageMsg.text && (
                  <p
                    className={`admin-message${homepageMsg.type ? ` ${homepageMsg.type}` : ''}`}
                    role="status"
                  >
                    {homepageMsg.text}
                  </p>
                )}
              </form>
            </section>
          )}

          <p className="admin-footer">
            Content is stored in Supabase and is shared with every website visitor. Database
            permissions are enforced by row-level security.
          </p>
        </section>
      )}
    </main>
  );
}
