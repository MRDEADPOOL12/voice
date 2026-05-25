export type Category = 'food' | 'mood' | 'meds' | 'exercise' | 'prayer' | 'expenses';
export type TimeHint = 'morning' | 'afternoon' | 'evening' | 'now';
export type DateHint = 'today' | 'yesterday' | 'tomorrow' | 'day_after_tomorrow';

export interface LogEntry {
  category:       Category;
  detail:         string;
  title:          string;
  timeHint:       TimeHint;
  dateHint:       DateHint;
  emoji:          string;
  formattedTitle: string;
}

export interface CalendarEventResult {
  id:       string;
  htmlLink: string;
}

export interface LogResult {
  entry: LogEntry;
  event: CalendarEventResult;
}

export interface LogResponse {
  results:       LogResult[];
  rawTranscript: string;
}

export interface SessionLogItem {
  id:         string;
  transcript: string;
  results:    LogResult[];
  timestamp:  Date;
}