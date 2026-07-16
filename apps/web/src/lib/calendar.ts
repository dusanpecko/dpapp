import type { Event } from '@/types/database';

/**
 * Generates an iCal string for a single event or a list of events.
 */
export function generateICal(events: Event | Event[]): string {
    const eventList = Array.isArray(events) ? events : [events];

    let ical = 'BEGIN:VCALENDAR\n';
    ical += 'VERSION:2.0\n';
    ical += 'PRODID:-//Parochia.one//NONSGML Calendar//SK\n';
    ical += 'CALSCALE:GREGORIAN\n';
    ical += 'METHOD:PUBLISH\n';

    eventList.forEach(event => {
        ical += 'BEGIN:VEVENT\n';
        ical += `UID:${event.id}@parochia.one\n`;
        ical += `DTSTAMP:${formatIcsDate(new Date())}\n`;

        if (event.all_day) {
            const start = new Date(event.start_datetime);
            ical += `DTSTART;VALUE=DATE:${formatIcsDate(start).slice(0, 8)}\n`;

            // End date for all-day events is exclusive (start of the next day)
            const end = event.end_datetime ? new Date(event.end_datetime) : new Date(start);
            if (!event.end_datetime) end.setDate(end.getDate() + 1);
            ical += `DTEND;VALUE=DATE:${formatIcsDate(end).slice(0, 8)}\n`;
        } else {
            ical += `DTSTART:${formatIcsDate(new Date(event.start_datetime))}\n`;
            if (event.end_datetime) {
                ical += `DTEND:${formatIcsDate(new Date(event.end_datetime))}\n`;
            }
        }

        ical += `SUMMARY:${escapeIcs(event.title)}\n`;
        if (event.description) {
            ical += `DESCRIPTION:${escapeIcs(event.description)}\n`;
        }
        if (event.location) {
            ical += `LOCATION:${escapeIcs(event.location)}\n`;
        }
        if (event.recurrence_rule) {
            ical += `RRULE:${event.recurrence_rule}\n`;
        }

        ical += 'END:VEVENT\n';
    });

    ical += 'END:VCALENDAR';

    return ical;
}

function formatIcsDate(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcs(str: string): string {
    return str.replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n');
}
