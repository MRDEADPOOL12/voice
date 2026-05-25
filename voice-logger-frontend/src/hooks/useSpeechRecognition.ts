'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

export type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error';

interface SpeechRecognitionHook {
  transcript:  string;
  status:      RecognitionStatus;
  error:       string | null;
  isSupported: boolean;
  start:       () => void;
  stop:        () => void;
  reset:       () => void;
  markIdle:    () => void;
}

export function useSpeechRecognition(
  onResult: (transcript: string) => void,
  lang = 'en-US'
): SpeechRecognitionHook {
  const [transcript, setTranscript] = useState('');
  const [status,     setStatus    ] = useState<RecognitionStatus>('idle');
  const [error,      setError     ] = useState<string | null>(null);

  const latestRef   = useRef('');
  const instanceRef = useRef<any>(null);
  const onResultRef = useRef(onResult);

  useEffect(() => { onResultRef.current = onResult; }, [onResult]);

  const isSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const start = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition not supported. Use Chrome or Edge.');
      setStatus('error');
      return;
    }

    const w = window as any;
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    const recognition = new Ctor();

    recognition.lang           = lang;
    recognition.continuous     = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      latestRef.current = '';
      setTranscript('');
      setStatus('listening');
      setError(null);
    };

    recognition.onresult = (event: any) => {
      const current = Array.from(event.results as any[])
        .map((r: any) => r[0].transcript)
        .join('');
      latestRef.current = current;
      setTranscript(current);
    };

    recognition.onend = () => {
      instanceRef.current = null;
      const final = latestRef.current.trim();
      if (final) {
        setStatus('processing');
        onResultRef.current(final);
      } else {
        setStatus('idle');
      }
    };

    recognition.onerror = (event: any) => {
      instanceRef.current = null;
      if (event.error !== 'no-speech') {
        setError(`Recognition error: ${event.error}`);
        setStatus('error');
      } else {
        setStatus('idle');
      }
    };

    instanceRef.current = recognition;
    recognition.start();
  }, [isSupported, lang]);

  const stop     = useCallback(() => { instanceRef.current?.stop(); }, []);
  const markIdle = useCallback(() => { setStatus('idle'); setError(null); }, []);
  const reset    = useCallback(() => {
    instanceRef.current?.abort();
    instanceRef.current  = null;
    latestRef.current    = '';
    setTranscript('');
    setStatus('idle');
    setError(null);
  }, []);

  return { transcript, status, error, isSupported, start, stop, reset, markIdle };
}
