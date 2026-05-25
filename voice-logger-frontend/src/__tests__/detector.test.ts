import { describe, it, expect } from 'vitest';
import { EntryDetector } from '@/lib/ai/detector';

describe('EntryDetector.parseResponse', () => {
  it('parses a single food entry', () => {
    const raw = JSON.stringify([{
      category: 'food',
      detail:   'chicken salad for lunch',
      title:    'Lunch — chicken salad',
      timeHint: 'afternoon',
    }]);

    const entries = EntryDetector.parseResponse(raw);

    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe('food');
    expect(entries[0].detail).toBe('chicken salad for lunch');
    expect(entries[0].emoji).toBe('🍽️');
    expect(entries[0].timeHint).toBe('afternoon');
    expect(entries[0].formattedTitle).toContain('🍽️');
    expect(entries[0].formattedTitle).toContain('chicken salad');
  });

  it('parses multi-category utterance', () => {
    const raw = JSON.stringify([
      { category: 'food',  detail: 'chicken salad', title: 'Lunch', timeHint: 'afternoon' },
      { category: 'mood',  detail: 'feeling good',  title: 'Mood check', timeHint: 'now' },
    ]);

    const entries = EntryDetector.parseResponse(raw);

    expect(entries).toHaveLength(2);
    expect(entries.map(e => e.category)).toEqual(['food', 'mood']);
  });

  it('returns empty array for empty JSON array', () => {
    const entries = EntryDetector.parseResponse('[]');
    expect(entries).toHaveLength(0);
  });

  it('strips markdown code fences before parsing', () => {
    const raw = '```json\n[{"category":"exercise","detail":"30 min run","title":"Morning run","timeHint":"morning"}]\n```';
    const entries = EntryDetector.parseResponse(raw);

    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe('exercise');
  });

  it('filters out unknown categories gracefully', () => {
    const raw = JSON.stringify([
      { category: 'unknown_cat', detail: 'test', title: 'Test', timeHint: 'now' },
      { category: 'prayer',      detail: 'Fajr', title: 'Fajr prayer', timeHint: 'morning' },
    ]);

    const entries = EntryDetector.parseResponse(raw);

    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe('prayer');
  });

  it('falls back to "now" for invalid timeHint values', () => {
    const raw = JSON.stringify([{
      category: 'expenses',
      detail:   '40 AED groceries',
      title:    'Grocery expense',
      timeHint: 'midnight', // invalid
    }]);

    const entries = EntryDetector.parseResponse(raw);

    expect(entries[0].timeHint).toBe('now');
  });

  it('throws on non-JSON response', () => {
    expect(() => EntryDetector.parseResponse('Not JSON at all')).toThrow();
  });

  it('throws when response is not an array', () => {
    expect(() => EntryDetector.parseResponse('{"category":"food"}')).toThrow();
  });
});
