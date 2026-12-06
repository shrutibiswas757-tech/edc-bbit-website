function normalizeSupabaseUrl(raw) {
  return String(raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');
}

const cases = [
  ['https://example.supabase.co/rest/v1/', 'https://example.supabase.co'],
  ['https://example.supabase.co/rest/v1', 'https://example.supabase.co'],
  ['https://example.supabase.co/', 'https://example.supabase.co'],
  ['"https://example.supabase.co/rest/v1/"', 'https://example.supabase.co'],
  ['https://example.supabase.co', 'https://example.supabase.co'],
];

for (const [input, expected] of cases) {
  const got = normalizeSupabaseUrl(input);
  if (got !== expected) {
    console.error('FAIL', JSON.stringify(input), '=>', got);
    process.exit(1);
  }
}

console.log('normalize ok');
