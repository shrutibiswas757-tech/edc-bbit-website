const body = JSON.stringify({
  email: 'not-a-real-admin@example.com',
  password: 'wrong-password',
});

for (const url of [
  'https://dsdtrihyrnjykvloikox.supabase.co/rest/v1/auth/v1/token?grant_type=password',
  'https://dsdtrihyrnjykvloikox.supabase.co/auth/v1/token?grant_type=password',
]) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
  const text = await response.text();
  console.log(response.status, url.replace('https://dsdtrihyrnjykvloikox.supabase.co', ''));
  console.log(text.slice(0, 240));
}
