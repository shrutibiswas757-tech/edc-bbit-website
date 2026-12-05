(function () {
  "use strict";

  const config = window.EDC_SUPABASE_CONFIG || {};
  const url = window.SUPABASE_URL || config.url || "";
  const anonKey = window.SUPABASE_ANON_KEY || config.anonKey || "";
  const hasPlaceholder = /YOUR_PROJECT_ID|YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY/i.test(
    `${url} ${anonKey}`
  );
  const configured = Boolean(url && anonKey && !hasPlaceholder);
  const client =
    configured && window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(url, anonKey)
      : null;

  function isPastVolunteerMember(member) {
    if (!member || typeof member !== "object") return false;

    return ["role", "designation", "badge", "category"].some((field) => {
      const value = member[field];
      return typeof value === "string" && /\bpast[\s_-]+vol(?:unteer|enteer)s?\b/i.test(value);
    });
  }

  async function loadContent(options = {}) {
    if (!configured) return {};
    if (!client) {
      throw new Error("Supabase is configured, but its JavaScript client is unavailable.");
    }

    const { data, error } = await client
      .from("site_content")
      .select("key, value");

    if (error) throw error;

    const content = {};
    (data || []).forEach((row) => {
      content[row.key] = row.value;
    });

    if (!options.includePastVolunteers && Array.isArray(content.members)) {
      content.members = content.members.filter((member) => !isPastVolunteerMember(member));
    }

    return content;
  }

  async function saveContent(key, value) {
    if (!client) {
      throw new Error("Supabase is not configured. Add the project URL and anon key to supabase-config.js.");
    }

    if (key === "members") {
      if (!Array.isArray(value)) {
        throw new Error("The member roster must be an array.");
      }
      if (value.some(isPastVolunteerMember)) {
        throw new Error("Past Volunteer members must be removed before publishing the roster.");
      }
    }

    const { error } = await client
      .from("site_content")
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );

    if (error) throw error;
  }

  async function submitJoinRequest(request) {
    if (!client) throw new Error("Applications require the shared EDC database. Please try again later.");
    const normalizedRequest = {
      ...request,
      email: String(request.email || "").trim().toLowerCase(),
      phone: String(request.phone || "").replace(/\D/g, "")
    };
    const { error } = await client.rpc("submit_join_request", {
      p_id: normalizedRequest.id,
      p_pass_id: normalizedRequest.pass_id,
      p_name: normalizedRequest.name,
      p_email: normalizedRequest.email,
      p_phone: normalizedRequest.phone,
      p_roll: normalizedRequest.roll,
      p_dept: normalizedRequest.dept,
      p_year: normalizedRequest.year,
      p_interests: normalizedRequest.interests || [],
      p_reason: normalizedRequest.reason || "",
      p_idea: normalizedRequest.idea || ""
    });
    if (error?.code === "23505") {
      throw new Error("An application with this email or mobile number already exists. Each student may apply once.");
    }
    if (error) throw error;
  }

  async function loadJoinRequests(admin = false) {
    if (!client) return [];
    let query = client.from("join_requests").select("*").order("created_at", { ascending: false });
    if (!admin) query = query.eq("status", "Approved");
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function updateJoinRequestStatus(id, status) {
    if (!client) throw new Error("Supabase is not configured.");
    const { error } = await client.from("join_requests").update({ status, reviewed_at: new Date().toISOString() }).eq("id", id);
    if (error) throw error;
  }

  async function loadApprovedMembers() {
    if (!client) return [];
    const { data, error } = await client.rpc("get_approved_members");
    if (error) throw error;
    return data || [];
  }

  async function submitContactMessage(message) {
    if (!client) throw new Error("Contact messages require the shared EDC database. Please email the cell directly.");
    const { error } = await client.from("contact_messages").insert(message);
    if (error) throw error;
  }

  async function loadCalendarEvents(includeUnpublished = false) {
    if (!client) return [];
    let query = client.from("calendar_events").select("*").order("start_date", { ascending: true });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map((event) => ({ id: event.id, title: event.title, startDate: event.start_date, startTime: event.start_time, endDate: event.end_date, endTime: event.end_time, venue: event.venue, description: event.description, category: event.category || "general", published: event.published }));
  }

  async function saveCalendarEvents(events) {
    if (!client) throw new Error("Supabase is not configured.");
    const existing = await client.from("calendar_events").select("id");
    if (existing.error) throw existing.error;
    const rows = events.map((event) => ({ id: event.id, title: event.title, start_date: event.startDate, start_time: event.startTime, end_date: event.endDate, end_time: event.endTime, venue: event.venue, description: event.description, category: event.category || "general", published: event.published !== false }));
    if (rows.length) { const saved = await client.from("calendar_events").upsert(rows, { onConflict: "id" }); if (saved.error) throw saved.error; }
    const keep = new Set(rows.map((row) => row.id));
    for (const row of existing.data || []) if (!keep.has(row.id)) { const removed = await client.from("calendar_events").delete().eq("id", row.id); if (removed.error) throw removed.error; }
  }

  window.EDCBackend = {
    client,
    configured,
    loadContent,
    saveContent,
    submitJoinRequest,
    loadJoinRequests,
    updateJoinRequestStatus,
    loadApprovedMembers,
    submitContactMessage,
    loadCalendarEvents,
    saveCalendarEvents,
    isPastVolunteerMember
  };
})();
