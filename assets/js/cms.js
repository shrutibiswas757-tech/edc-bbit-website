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

  window.EDCBackend = {
    client,
    configured,
    loadContent,
    saveContent,
    isPastVolunteerMember
  };
})();
