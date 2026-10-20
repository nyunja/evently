import { Event } from '../context/EventContext';

/**
 * Parse an event's free-text date/time into a Date.
 * Returns null when the value cannot be parsed (e.g. "Tonight", "This Weekend").
 */
export const parseEventDate = (date: string, time: string): Date | null => {
  const combined = `${date || ''} ${time || ''}`.trim();
  if (!combined) return null;

  const parsed = new Date(combined);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatGoogleDate = (d: Date) =>
  d.toISOString().replace(/-|:|\.\d\d\d/g, '');

export const generateGoogleCalendarUrl = (event: Event): string | null => {
  const dateObj = parseEventDate(event.date, event.time);
  if (!dateObj) return null;

  const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const title = encodeURIComponent(event.title);

  // Create an end time 2 hours later
  const endDateObj = new Date(dateObj.getTime() + 2 * 60 * 60 * 1000);

  const dates = encodeURIComponent(`${formatGoogleDate(dateObj)}/${formatGoogleDate(endDateObj)}`);
  const details = encodeURIComponent(event.description || '');
  const location = encodeURIComponent(`${event.venue}, ${event.location}`);

  return `${baseUrl}&text=${title}&dates=${dates}&details=${details}&location=${location}`;
};

export const downloadIcsFile = (event: Event): boolean => {
  const dateObj = parseEventDate(event.date, event.time);
  if (!dateObj) return false;

  const endDateObj = new Date(dateObj.getTime() + 2 * 60 * 60 * 1000);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Evently//App//EN',
    'BEGIN:VEVENT',
    `DTSTART:${formatGoogleDate(dateObj)}`,
    `DTEND:${formatGoogleDate(endDateObj)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${(event.description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${event.venue}, ${event.location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  return true;
};
