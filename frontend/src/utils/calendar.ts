import { Event } from '../context/EventContext';

export const generateGoogleCalendarUrl = (event: Event) => {
  const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const title = encodeURIComponent(event.title);
  
  // Format dates for Google Calendar (YYYYMMDDTHHmmssZ)
  // Assuming event.date is 'Month DD, YYYY' and time is 'HH:mm'
  const dateObj = new Date(`${event.date} ${event.time}`);
  
  // Create an end time 2 hours later
  const endDateObj = new Date(dateObj.getTime() + 2 * 60 * 60 * 1000);

  const formatGoogleDate = (d: Date) => {
    return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
  };

  const dates = encodeURIComponent(`${formatGoogleDate(dateObj)}/${formatGoogleDate(endDateObj)}`);
  const details = encodeURIComponent(event.description);
  const location = encodeURIComponent(`${event.venue}, ${event.location}`);

  return `${baseUrl}&text=${title}&dates=${dates}&details=${details}&location=${location}`;
};

export const downloadIcsFile = (event: Event) => {
  const dateObj = new Date(`${event.date} ${event.time}`);
  const endDateObj = new Date(dateObj.getTime() + 2 * 60 * 60 * 1000);

  const formatIcsDate = (d: Date) => {
    return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
  };

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Evently//App//EN',
    'BEGIN:VEVENT',
    `DTSTART:${formatIcsDate(dateObj)}`,
    `DTEND:${formatIcsDate(endDateObj)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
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
};
