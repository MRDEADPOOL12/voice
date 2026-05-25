import type { LogEntry, CalendarEventResult } from '@/lib/types';

const EVENTS_ENDPOINT = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const TIME_HINT_HOUR: Record<LogEntry['timeHint'], number | null> = {
  morning:   8,
  afternoon: 13,
  evening:   18,
  now:       null,
};
const EVENT_DURATION_MS = 15 * 60 * 1000;

interface GoogleCalendarEvent {
  summary: string;
  description: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
}

export class CalendarService {
  private readonly accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private buildEventTime(timeHint: LogEntry['timeHint']): Date {
    const now = new Date();
    const hour = TIME_HINT_HOUR[timeHint];

    if (hour === null) return now;

    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0);
  }

  private buildEvent(entry: LogEntry, timezone: string): GoogleCalendarEvent {
    const start = this.buildEventTime(entry.timeHint);
    const end   = new Date(start.getTime() + EVENT_DURATION_MS);

    return {
      summary: entry.formattedTitle,
      description: [
        `Logged via Voice Life-Logger`,
        `Category: ${entry.category}`,
        `Detail: ${entry.detail}`,
      ].join('\n'),
      start: { dateTime: start.toISOString(), timeZone: timezone },
      end:   { dateTime: end.toISOString(),   timeZone: timezone },
    };
  }

  async insertEvent(entry: LogEntry, timezone = 'UTC'): Promise<CalendarEventResult> {
    const body = this.buildEvent(entry, timezone);
    const res  = await fetch(EVENTS_ENDPOINT, {
      method:  'POST',
      headers: {
        Authorization:  `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`Calendar insert failed (${res.status}): ${JSON.stringify(err)}`);
    }

    const data = await res.json();
    return { id: data.id, htmlLink: data.htmlLink };
  }

  async insertAll(entries: LogEntry[], timezone = 'UTC'): Promise<CalendarEventResult[]> {
    return Promise.all(entries.map(e => this.insertEvent(e, timezone)));
  }
}
