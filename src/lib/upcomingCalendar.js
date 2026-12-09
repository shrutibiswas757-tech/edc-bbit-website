// Change timeZone to choose the calendar clock. Compare ISO end dates inclusively
// to keep an announcement through its entire final day, regardless of its end time.
const calendarClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function calendarToday(now = Date.now()) {
  const parts = Object.fromEntries(calendarClock.formatToParts(now).map(p => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function finalDay(event) {
  return event.endDate || event.startDate;
}

function* occurrences(event) {
  yield event;
  if (!event.repeatYearly) return;

  const duration = Date.parse(finalDay(event)) - Date.parse(event.startDate);
  if (!Number.isFinite(duration)) return;
  for (let year = Number(event.startDate.slice(0, 4)) + 1; year <= 9999; year++) {
    const startDate = String(year).padStart(4, '0') + event.startDate.slice(4);
    const start = new Date(startDate + 'T00:00:00Z');
    // February 29 recurs in the next year that actually has that date.
    if (start.getUTCDate() !== Number(startDate.slice(-2))) continue;
    const endDate = new Date(start.getTime() + duration).toISOString().slice(0, 10);
    yield { ...event, startDate, endDate };
  }
}

export function upcomingEvents(events, today) {
  return events.flatMap(event => {
    for (const occurrence of occurrences(event)) {
      if (finalDay(occurrence) >= today) return [occurrence];
    }
    return [];
  })
    .sort((a, b) => a.startDate.localeCompare(b.startDate)
      || (a.startTime || '').localeCompare(b.startTime || ''));
}

export function pastEvents(events, today) {
  const past = [];
  for (const event of events) {
    for (const occurrence of occurrences(event)) {
      if (finalDay(occurrence) >= today) break;
      past.push(occurrence);
    }
  }
  return past.sort((a, b) => finalDay(b).localeCompare(finalDay(a))
    || (b.endTime || '23:59').localeCompare(a.endTime || '23:59'));
}
