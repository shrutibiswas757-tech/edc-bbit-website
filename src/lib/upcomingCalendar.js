// Change timeZone to choose the calendar clock. Compare ISO end dates inclusively
// to keep an announcement through its entire final day, regardless of its end time.
const calendarClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function calendarToday(now = Date.now()) {
  const parts = Object.fromEntries(calendarClock.formatToParts(now).map(p => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function upcomingOccurrence(event, today) {
  const end = event.endDate || event.startDate;
  if (end >= today) return event;
  if (!event.repeatYearly) return null;

  const originalYear = Number(end.slice(0, 4));
  const duration = Date.parse(end) - Date.parse(event.startDate);
  if (!Number.isFinite(duration)) return null;
  for (let year = Number(today.slice(0, 4)); year <= 9999; year++) {
    const startYear = Number(event.startDate.slice(0, 4)) + year - originalYear;
    const startDate = String(startYear) + event.startDate.slice(4);
    const start = new Date(startDate + 'T00:00:00Z');
    // February 29 recurs in the next year that actually has that date.
    if (start.getUTCDate() !== Number(startDate.slice(-2))) continue;
    const endDate = new Date(start.getTime() + duration).toISOString().slice(0, 10);
    if (endDate >= today) return { ...event, startDate, endDate };
  }
  return null;
}

export function upcomingEvents(events, today) {
  return events.map(event => upcomingOccurrence(event, today)).filter(Boolean)
    .sort((a, b) => a.startDate.localeCompare(b.startDate)
      || (a.startTime || '').localeCompare(b.startTime || ''));
}
