import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

const isNative = Platform.OS !== 'web';

type SpeechRecognitionModule =
  typeof import('expo-speech-recognition');

let nativeModule: SpeechRecognitionModule | null = null;
if (isNative) {
  try {
    nativeModule = require('expo-speech-recognition');
  } catch {
    nativeModule = null;
  }
}

const noopEventHook = (_event: string, _listener: unknown) => {};

const useNativeEvent: <K extends string>(
  event: K,
  listener: (payload: never) => void
) => void = nativeModule
  ? (nativeModule.useSpeechRecognitionEvent as never)
  : (noopEventHook as never);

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

export function toLocale(lang: string): string {
  const base = lang.toLowerCase();
  if (base.startsWith('hi')) return 'hi-IN';
  if (base.startsWith('en')) return 'en-IN';
  return lang;
}

export function nativeRecognitionAvailable(): boolean {
  return isNative && !!nativeModule;
}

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
  const [supported, setSupported] = useState(isNative ? !!nativeModule : true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const gotResult = useRef(false);
  const manualStop = useRef(false);
  const errorReported = useRef(false);
  const finalHandler = useRef(onFinal);
  const interimHandler = useRef(onInterim);
  const errorHandler = useRef(onError);

  finalHandler.current = onFinal;
  interimHandler.current = onInterim;
  errorHandler.current = onError;

  useEffect(() => {
    if (isNative) {
      setSupported(!!nativeModule);
      return;
    }
    setSupported(!!getRecognitionConstructor());
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  useNativeEvent('start', () => {
    if (isNative) setListening(true);
  });

  useNativeEvent('result', (event: { isFinal: boolean; results: { transcript: string }[] }) => {
    if (!isNative) return;
    const transcript = event.results?.[0]?.transcript ?? '';
    if (!transcript) return;
    gotResult.current = true;
    if (event.isFinal) {
      setListening(false);
      finalHandler.current(transcript.trim());
    } else {
      interimHandler.current?.(transcript.trim());
    }
  });

  useNativeEvent('error', (event: { error: string }) => {
    if (!isNative) return;
    const code = event.error;
    if (code === 'aborted') return;
    setListening(false);
    errorReported.current = true;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      errorHandler.current?.('permission');
    } else if (code === 'no-speech' || code === 'speech-timeout') {
      errorHandler.current?.('no-speech');
    } else if (code === 'network') {
      errorHandler.current?.('network');
    } else if (code === 'language-not-supported') {
      errorHandler.current?.('unsupported');
    } else {
      errorHandler.current?.('unknown');
    }
  });

  useNativeEvent('end', () => {
    if (!isNative) return;
    setListening(false);
    if (!gotResult.current && !manualStop.current && !errorReported.current) {
      errorHandler.current?.('no-speech');
    }
  });

  const stop = useCallback(() => {
    manualStop.current = true;
    if (isNative) {
      try {
        nativeModule?.ExpoSpeechRecognitionModule.stop();
      } catch {
        // ignore
      }
    } else {
      recognitionRef.current?.stop();
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    gotResult.current = false;
    manualStop.current = false;
    errorReported.current = false;

    if (isNative) {
      if (!nativeModule) {
        errorHandler.current?.('unsupported');
        return;
      }
      const { ExpoSpeechRecognitionModule } = nativeModule;
      (async () => {
        try {
          const permission =
            await ExpoSpeechRecognitionModule.requestPermissionsAsync();
          if (!permission.granted) {
            errorHandler.current?.('permission');
            return;
          }
          setListening(true);
          ExpoSpeechRecognitionModule.start({
            lang: toLocale(lang),
            interimResults: true,
            continuous: false,
            maxAlternatives: 1,
            requiresOnDeviceRecognition: false,
            addsPunctuation: false,
          });
        } catch {
          setListening(false);
          errorHandler.current?.('unknown');
        }
      })();
      return;
    }

    const Ctor = getRecognitionConstructor();
    if (!Ctor) {
      errorHandler.current?.('unsupported');
      return;
    }
    recognitionRef.current?.abort();
    const recognition = new Ctor();
    recognition.lang = toLocale(lang);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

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
      errorReported.current = true;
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
      if (!gotResult.current && !manualStop.current && !errorReported.current) {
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

if (!isNative && typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function speak(text: string, lang: 'hi' | 'en') {
  if (isNative) {
    try {
      Speech.stop();
      Speech.speak(text, {
        language: toLocale(lang),
        rate: 0.95,
        pitch: 1,
      });
    } catch {
      // ignore speech failures
    }
    return;
  }

  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = toLocale(lang);
    utterance.rate = 0.98;
    utterance.pitch = 1;
    if (!cachedVoices.length) loadVoices();
    const voice =
      cachedVoices.find((v) =>
        v.lang?.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in')
      ) ?? cachedVoices.find((v) => v.lang?.toLowerCase().startsWith(lang));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis failures
  }
}

export function stopSpeaking() {
  if (isNative) {
    try {
      Speech.stop();
    } catch {
      // ignore
    }
    return;
  }
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speechSupported(): boolean {
  if (isNative) return !!nativeModule;
  if (typeof window === 'undefined') return false;
  return !!window.speechSynthesis;
}
