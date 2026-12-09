import { createClient } from '@supabase/supabase-js';

function normalizeSupabaseUrl(raw) {
  // The client needs the project origin. A REST path (/rest/v1) makes Auth
  // call /rest/v1/auth/v1, which Supabase rejects as an invalid path.
  return String(raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');
}

const url = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || ''
);

const anonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.SUPABASE_ANON_KEY ||
  ''
).trim();

const hasPlaceholder = /YOUR_PROJECT_ID|YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY/i.test(
  `${url} ${anonKey}`
);

export const configured = Boolean(url && anonKey && !hasPlaceholder);
export const supabase = configured ? createClient(url, anonKey) : null;

export function isPastVolunteerMember(member) {
  if (!member || typeof member !== 'object') return false;
  return ['role', 'designation', 'badge', 'category'].some((field) => {
    const value = member[field];
    return typeof value === 'string' && /\bpast[\s_-]+vol(?:unteer|enteer)s?\b/i.test(value);
  });
}

export function isFormerMember(member) {
  return Boolean(
    member &&
      (member.status === 'former' ||
        (typeof member.category === 'string' && /\bformer\b/i.test(member.category)))
  );
}

export async function loadContent(options = {}) {
  if (!configured || !supabase) return {};

  const { data, error } = await supabase
    .from('site_content')
    .select('key, value');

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

export async function saveContent(key, value) {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local or deployment environment variables.'
    );
  }

  if (key === 'members') {
    if (!Array.isArray(value)) {
      throw new Error('The member roster must be an array.');
    }
    if (value.some(isPastVolunteerMember)) {
      throw new Error('Past Volunteer members must be removed before publishing the roster.');
    }
  }

  const { error } = await supabase
    .from('site_content')
    .upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    );

  if (error) throw error;
}

export async function submitJoinRequest(request) {
  if (!supabase) {
    throw new Error('Applications require the shared EDC database. Please try again later.');
  }

  const normalizedRequest = {
    ...request,
    email: String(request.email || '').trim().toLowerCase(),
    phone: String(request.phone || '').replace(/\D/g, ''),
  };

  const { error } = await supabase.rpc('submit_join_request', {
    p_id: normalizedRequest.id,
    p_pass_id: normalizedRequest.pass_id,
    p_name: normalizedRequest.name,
    p_email: normalizedRequest.email,
    p_phone: normalizedRequest.phone,
    p_roll: normalizedRequest.roll,
    p_dept: normalizedRequest.dept,
    p_year: normalizedRequest.year,
    p_interests: normalizedRequest.interests || [],
    p_reason: normalizedRequest.reason || '',
    p_idea: normalizedRequest.idea || '',
  });

  if (error?.code === '23505') {
    throw new Error(
      'An application with this email or mobile number already exists. Each student may apply once.'
    );
  }
  if (error) throw error;
}

export async function loadJoinRequests(admin = false) {
  if (!supabase) return [];
  let query = supabase
    .from('join_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (!admin) query = query.eq('status', 'Approved');
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function updateJoinRequestStatus(id, status) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('join_requests')
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function loadApprovedMembers() {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('get_approved_members');
  if (error) throw error;
  return data || [];
}

export async function submitContactMessage(message) {
  if (!supabase) {
    throw new Error(
      'Contact messages require the shared EDC database. Please email the cell directly.'
    );
  }
  const { error } = await supabase.from('contact_messages').insert(message);
  if (error) throw error;
}

export async function loadContactMessages() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function deleteContactMessage(id) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) throw error;
}

export async function loadCalendarEvents(includeUnpublished = false) {
  if (!supabase) return [];
  let query = supabase
    .from('calendar_events')
    .select('*')
    .order('start_date', { ascending: true });
  if (!includeUnpublished) query = query.eq('published', true);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((event) => ({
    id: event.id,
    title: event.title,
    startDate: event.start_date,
    repeatYearly: event.repeat_yearly === true,
    startTime: event.start_time,
    endDate: event.end_date,
    endTime: event.end_time,
    venue: event.venue,
    description: event.description,
    category: event.category || 'general',
    published: event.published,
  }));
}

export async function saveCalendarEvents(events) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const existing = await supabase.from('calendar_events').select('id');
  if (existing.error) throw existing.error;

  const rows = events.map((event) => ({
    id: event.id,
    title: event.title,
    start_date: event.startDate,
    start_time: event.startTime,
    end_date: event.endDate,
    end_time: event.endTime,
    venue: event.venue,
    description: event.description,
    category: event.category || 'general',
    published: event.published !== false,
  }));

  if (rows.length) {
    const saved = await supabase
      .from('calendar_events')
      .upsert(rows, { onConflict: 'id' });
    if (saved.error) throw saved.error;
  }

  const keep = new Set(rows.map((row) => row.id));
  for (const row of existing.data || []) {
    if (!keep.has(row.id)) {
      const removed = await supabase.from('calendar_events').delete().eq('id', row.id);
      if (removed.error) throw removed.error;
    }
  }
}
