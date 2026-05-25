'use client';

import { useCallback, useState } from 'react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import type { LogResponse } from '@/lib/types';

const LANGUAGES = [
  { code: 'en-US', label: 'English'  },
  { code: 'ar-SA', label: 'العربية'  },
  { code: 'hi-IN', label: 'हिंदी'    },
  { code: 'ur-PK', label: 'اردو'     },
  { code: 'fr-FR', label: 'Français' },
  { code: 'fil-PH',label: 'Filipino' },
];

interface VoiceRecorderProps {
  onLogComplete: (response: LogResponse) => void;
  onError:       (message: string) => void;
}

export function VoiceRecorder({ onLogComplete, onError }: VoiceRecorderProps) {
  const [lang, setLang] = useState('en-US');

  const handleTranscriptReady = useCallback(async (transcript: string) => {
    try {
      const res = await fetch('/api/log', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          transcript,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });

      const data: LogResponse = await res.json();
      if (!res.ok) throw new Error((data as any).error ?? 'Request failed');
      onLogComplete(data);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      markIdle();
    }
  }, [onLogComplete, onError]);

  const { transcript, status, error, isSupported, start, stop, markIdle } =
    useSpeechRecognition(handleTranscriptReady, lang);

  const isListening  = status === 'listening';
  const isProcessing = status === 'processing';

  const handleMicClick = () => {
    if (isListening)  { stop();  return; }
    if (isProcessing) { return;  }
    start();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <select
        value={lang}
        onChange={e => setLang(e.target.value)}
        disabled={isListening || isProcessing}
        className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:opacity-50"
      >
        {LANGUAGES.map(l => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>

      <div className="relative">
        {isListening && (
          <>
            <span className="absolute inset-0 rounded-full bg-red-400/20 animate-ping" />
            <span className="absolute inset-[-10px] rounded-full border-2 border-red-400/30 animate-pulse-ring" />
          </>
        )}
        <button
          onClick={handleMicClick}
          disabled={!isSupported || isProcessing}
          aria-label={isListening ? 'Stop recording' : 'Start recording'}
          className={[
            'relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand',
            isListening
              ? 'bg-red-500 text-white shadow-lg shadow-red-200'
              : isProcessing
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-brand text-white shadow-lg shadow-brand/30 hover:bg-brand-dark active:scale-95',
            !isSupported && 'opacity-40 cursor-not-allowed',
          ].join(' ')}
        >
          {isProcessing ? <SpinnerIcon /> : isListening ? <StopIcon /> : <MicIcon />}
        </button>
      </div>

      <div className="h-10 flex items-center justify-center px-4 max-w-sm text-center">
        {isListening && transcript && (
          <p className="text-sm font-mono text-slate-500 animate-pulse truncate max-w-xs">{transcript}</p>
        )}
        {isProcessing && (
          <p className="text-sm text-slate-400">Classifying and logging…</p>
        )}
        {status === 'idle' && (
          <p className="text-sm text-slate-400">
            {isSupported ? 'Tap to speak' : 'Use Chrome or Edge'}
          </p>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
      <line x1="12" x2="12" y1="19" y2="22"/>
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin-slow">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
    </svg>
  );
}
