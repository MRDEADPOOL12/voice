'use client';

import { EntryCard } from './EntryCard';
import type { SessionLogItem } from '@/lib/types';

interface LogFeedProps {
  items: SessionLogItem[];
}

export function LogFeed({ items }: LogFeedProps) {
  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-md space-y-6 mt-4">
      {items.map(item => (
        <div key={item.id}>
          {/* Transcript header */}
          <p className="text-xs font-mono text-zinc-600 mb-3 px-1 truncate">
            &ldquo;{item.transcript}&rdquo;
          </p>

          {item.results.length === 0 ? (
            <p className="text-sm text-zinc-600 px-1">
              Nothing loggable detected — try being more specific.
            </p>
          ) : (
            <div className="space-y-2">
              {item.results.map((result, i) => (
                <EntryCard key={result.event.id} result={result} index={i} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
