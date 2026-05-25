'use client';

import type { LogResult } from '@/lib/types';

const CATEGORY_STYLES: Record<string, string> = {
  food:     'bg-orange-50  text-orange-600  border-orange-200',
  mood:     'bg-blue-50    text-blue-600    border-blue-200',
  meds:     'bg-purple-50  text-purple-600  border-purple-200',
  exercise: 'bg-green-50   text-green-600   border-green-200',
  prayer:   'bg-amber-50   text-amber-600   border-amber-200',
  expenses: 'bg-rose-50    text-rose-600    border-rose-200',
};

interface EntryCardProps {
  result: LogResult;
  index:  number;
  compact?: boolean;
}

export function EntryCard({ result, index, compact }: EntryCardProps) {
  const { entry, event } = result;
  const style = CATEGORY_STYLES[entry.category] ?? 'bg-slate-50 text-slate-600 border-slate-200';

  return (
    <div
      className={`flex items-start gap-3 bg-white rounded-xl border border-slate-100 shadow-sm animate-fade-up ${compact ? 'p-3' : 'p-4'}`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <span className="text-xl mt-0.5 select-none">{entry.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${style}`}>
            {entry.category}
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-snug">{entry.detail}</p>
      </div>
      <a
        href={event.htmlLink}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-xs text-slate-400 hover:text-brand transition-colors mt-0.5"
      >
        View →
      </a>
    </div>
  );
}
