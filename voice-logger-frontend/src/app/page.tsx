'use client';

import { useState, useCallback, useId } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { EntryCard } from '@/components/EntryCard';
import { AuthButton } from '@/components/AuthButton';
import type { LogResponse, SessionLogItem } from '@/lib/types';

type Tab = 'logger' | 'history';

const CATEGORY_ICONS: Record<string, string> = {
  food: '🍽️', mood: '😊', meds: '💊', exercise: '🏃', prayer: '🤲', expenses: '💸',
};

export default function HomePage() {
  const { data: session, status } = useSession();
  const [tab,        setTab       ] = useState<Tab>('logger');
  const [sessionLog, setSessionLog] = useState<SessionLogItem[]>([]);
  const [apiError,   setApiError  ] = useState<string | null>(null);
  const baseId = useId();

  const handleLogComplete = useCallback((response: LogResponse) => {
    setApiError(null);
    if (response.results.length === 0) return;
    setSessionLog(prev => [{
      id:         `${baseId}-${Date.now()}`,
      transcript: response.rawTranscript,
      results:    response.results,
      timestamp:  new Date(),
    }, ...prev]);
  }, [baseId]);

  const handleError = useCallback((msg: string) => setApiError(msg), []);

  const allResults = sessionLog.flatMap(item => item.results);
  const isAuthenticated = status === 'authenticated' && !!session;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <div className="text-center max-w-sm animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-brand flex items-center justify-center mx-auto mb-6 shadow-lg shadow-brand/30">
            <span className="text-2xl">🎙️</span>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Voice Life-Logger</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Speak naturally. Log food, mood, meds, exercise, prayer and expenses straight to Google Calendar.
          </p>
          {status === 'loading' ? (
            <div className="h-10 w-40 rounded-full bg-slate-200 animate-pulse mx-auto" />
          ) : (
            <button
              onClick={() => signIn('google')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand text-white font-medium text-sm hover:bg-brand-dark transition-colors shadow-lg shadow-brand/25"
            >
              Continue with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-900">Voice Logger</span>
          <nav className="flex gap-1">
            {(['logger', 'history'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={[
                  'px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all',
                  tab === t
                    ? 'bg-brand/10 text-brand'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50',
                ].join(' ')}
              >
                {t === 'logger' ? '🎙️ Logger' : `📋 History ${allResults.length > 0 ? `(${allResults.length})` : ''}`}
              </button>
            ))}
          </nav>
        </div>
        <AuthButton />
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12">
        {tab === 'logger' ? (
          <div className="w-full max-w-md flex flex-col items-center gap-8">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-slate-900">What happened today?</h2>
              <p className="text-sm text-slate-400 mt-1">Speak in any language</p>
            </div>

            <VoiceRecorder onLogComplete={handleLogComplete} onError={handleError} />

            {apiError && (
              <div className="w-full px-4 py-3 rounded-xl border border-red-100 bg-red-50 text-sm text-red-600">
                {apiError}
              </div>
            )}

            {sessionLog.length > 0 && (
              <div className="w-full space-y-4">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">This session</p>
                {sessionLog.map(item => (
                  <div key={item.id}>
                    <p className="text-xs font-mono text-slate-400 mb-2 truncate">"{item.transcript}"</p>
                    <div className="space-y-2">
                      {item.results.map((r, i) => <EntryCard key={r.event.id} result={r} index={i} />)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Session History</h2>
              <span className="text-sm text-slate-400">{allResults.length} entries logged</span>
            </div>

            {allResults.length === 0 ? (
              <div className="text-center py-20 text-slate-400">
                <p className="text-4xl mb-4">📋</p>
                <p className="text-sm">No entries yet — go to Logger and start speaking.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                  {Object.entries(
                    allResults.reduce((acc, r) => {
                      acc[r.entry.category] = (acc[r.entry.category] ?? 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([cat, count]) => (
                    <div key={cat} className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
                      <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                      <p className="text-2xl font-semibold text-slate-900 mt-2">{count}</p>
                      <p className="text-xs text-slate-400 capitalize mt-0.5">{cat}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  {sessionLog.map(item => (
                    <div key={item.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-mono text-slate-400 truncate flex-1">"{item.transcript}"</p>
                        <span className="text-xs text-slate-300 ml-3 shrink-0">
                          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {item.results.map((r, i) => <EntryCard key={r.event.id} result={r} index={i} compact />)}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
