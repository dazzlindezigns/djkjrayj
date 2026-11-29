import type { Booking, Client } from '../types';
import { format } from 'date-fns';

/** All DJ KJ events happen in Austin; event_date + start_time are Austin wall-clock time. */
export const EVENT_TIME_ZONE = 'America/Chicago';

/** Formats an instant as an iCalendar UTC timestamp, e.g. 20270712T230000Z. */
export function formatICSDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Offset (ms) between the time zone's wall clock and UTC at the given instant. */
function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const wallAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return wallAsUtc - utcMs;
}

/** Converts a wall-clock date/time in `timeZone` to the real instant (handles CST/CDT). */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string = EVENT_TIME_ZONE
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utc = guess - zoneOffsetMs(guess, timeZone);
  const corrected = guess - zoneOffsetMs(utc, timeZone);
  if (corrected !== utc) utc = corrected;
  return new Date(utc);
}

function escapeICS(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function generateICS(booking: Booking, client: Client): string {
  const eventType = booking.event_type ?? 'Event';
  const clientName = client.name;
  const title = `DJ KJ — ${eventType} for ${clientName}`;

  // Build start datetime
  const eventDateStr = booking.event_date ?? format(new Date(), 'yyyy-MM-dd');
  const startTimeStr = booking.start_time ?? '00:00:00';
  const [year, month, day] = eventDateStr.split('-').map(Number);
  const [hour, minute] = startTimeStr.split(':').map(Number);

  const startDate = zonedTimeToUtc(year, month, day, hour, minute);
  const hours = booking.hours ?? 2;
  const endDate = new Date(startDate.getTime() + hours * 60 * 60 * 1000);

  // Format UTC
  const dtStart = formatICSDate(startDate);
  const dtEnd = formatICSDate(endDate);
  const now = formatICSDate(new Date());

  const totalDollars = booking.total_price ? `$${(booking.total_price / 100).toFixed(2)}` : 'TBD';
  const depositDollars = booking.deposit_amount
    ? `$${(booking.deposit_amount / 100).toFixed(2)}`
    : 'TBD';

  const description = [
    `Client: ${escapeICS(clientName)}`,
    `Email: ${escapeICS(client.email)}`,
    `Phone: ${escapeICS(client.phone)}`,
    `Event Type: ${escapeICS(eventType)}`,
    `Total Price: ${totalDollars}`,
    `Deposit: ${escapeICS(depositDollars)}`,
    `Guests: ${booking.guest_count ?? 'TBD'}`,
  ].join('\\n');

  const location = booking.venue ? escapeICS(booking.venue) : '';

  const uid = `djkj-${booking.id}@djkjbookings.com`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DJ KJ Bookings//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeICS(title)}`,
    `DESCRIPTION:${description}`,
    ...(location ? [`LOCATION:${location}`] : []),
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadICS(booking: Booking, client: Client): void {
  const icsContent = generateICS(booking, client);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const eventType = booking.event_type ?? 'event';
  const safeName = client.name.replace(/\s+/g, '_').toLowerCase();
  link.download = `djkj_${safeName}_${eventType.replace(/\s+/g, '_').toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

