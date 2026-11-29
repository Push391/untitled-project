import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string; confidence: number };
  length: number;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

export function getRecognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export type SpeechErrorKind =
  | 'unsupported'
  | 'permission'
  | 'no-speech'
  | 'network'
  | 'unknown';

export function useSpeechRecognition({
  lang,
  onFinal,
  onInterim,
  onError,
}: {
  lang: string;
  onFinal: (text: string) => void;
  onInterim?: (text: string) => void;
  onError?: (kind: SpeechErrorKind) => void;
}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const gotResult = useRef(false);
  const manualStop = useRef(false);
  const finalHandler = useRef(onFinal);
  const interimHandler = useRef(onInterim);
  const errorHandler = useRef(onError);

  finalHandler.current = onFinal;
  interimHandler.current = onInterim;
  errorHandler.current = onError;

  useEffect(() => {
    setSupported(!!getRecognitionConstructor());
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    manualStop.current = true;
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionConstructor();
    if (!Ctor) {
      errorHandler.current?.('unsupported');
      return;
    }
    recognitionRef.current?.abort();
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    gotResult.current = false;
    manualStop.current = false;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalText += `${transcript} `;
        } else {
          interimText += transcript;
        }
      }
      const interim = (finalText + interimText).trim();
      if (interim) {
        gotResult.current = true;
        interimHandler.current?.(interim);
      }
      if (finalText.trim()) {
        gotResult.current = true;
        setListening(false);
        finalHandler.current(finalText.trim());
      }
    };

    recognition.onerror = (event) => {
      const code = event.error;
      if (code === 'aborted') return;
      setListening(false);
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        errorHandler.current?.('permission');
      } else if (code === 'no-speech') {
        errorHandler.current?.('no-speech');
      } else if (code === 'network') {
        errorHandler.current?.('network');
      } else {
        errorHandler.current?.('unknown');
      }
    };

    recognition.onend = () => {
      setListening(false);
      if (!gotResult.current && !manualStop.current) {
        errorHandler.current?.('no-speech');
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch {
      setListening(false);
      errorHandler.current?.('unknown');
    }
  }, [lang]);

  return { listening, supported, start, stop };
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function speak(text: string, lang: 'hi' | 'en') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.98;
    utterance.pitch = 1;
    if (!cachedVoices.length) loadVoices();
    const voice = cachedVoices.find((v) =>
      v.lang?.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in')
    ) ?? cachedVoices.find((v) => v.lang?.toLowerCase().startsWith(lang));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis failures
  }
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return !!window.speechSynthesis;
}
