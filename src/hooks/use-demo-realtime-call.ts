'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { CreateDemoSessionApi } from '@/services/demo/api';
import type { CallLanguage, DemoSession, VoiceGender } from '@/utils/interfaces/api/demo';
import {
  AnalyzeCallTranscriptionApi,
  type AnalyzeCallTranscriptionResponse,
  type AnalyzeCallTranscriptionTranscriptRow,
} from '@/services/caller-transcriptions/api';
import { type DemoToolCall, resolveToolCallMeta } from '@/features/demo/components/tool-call-toast';

export type DemoCallStatus = 'idle' | 'requesting' | 'connecting' | 'negotiating' | 'active' | 'muted' | 'ended' | 'error';
export type DemoOpeningGreetingStatus = 'idle' | 'pending' | 'speaking' | 'completed' | 'failed';

export type DemoTranscriptLine = {
  id: string;
  speaker: 'visitor' | 'agent';
  text: string;
  analysisText: string;
  timestampMs: number;
};

export type DemoAnalysisResult = AnalyzeCallTranscriptionResponse['data'];

export interface UseDemoRealtimeCallReturn {
  status: DemoCallStatus;
  error: string | null;
  elapsedSeconds: number;
  remainingSeconds: number;
  isMuted: boolean;
  session: DemoSession | null;
  transcripts: DemoTranscriptLine[];
  toolCalls: DemoToolCall[];
  dismissToolCall: (id: string) => void;
  analysis: DemoAnalysisResult | null;
  isAnalyzing: boolean;
  analysisError: string | null;
  openingGreetingStatus: DemoOpeningGreetingStatus;
  remoteAudioRef: RefObject<HTMLAudioElement | null>;
  startDemo: (demoId: string, gender: VoiceGender, language: CallLanguage) => Promise<boolean>;
  endDemo: () => Promise<void>;
  toggleMute: () => void;
}

const MIC_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  channelCount: 1,
};

const TRANSCRIPT_CORRECTIONS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /\bburning\s+eyes\b/gi, replacement: 'Burning Ice' },
  { pattern: /\bburning\s+ice\b/gi, replacement: 'Burning Ice' },
  { pattern: /\btelligence\b/gi, replacement: 'Tellgence' },
  { pattern: /\btellegence\b/gi, replacement: 'Tellgence' },
  { pattern: /\bnova\s+pay\b/gi, replacement: 'NovaPay' },
  { pattern: /\btellgence\s+pressure\s+washing\b/gi, replacement: 'Tellgence Pressure Washing' },
  { pattern: /\btellgencepressurewashing\b/gi, replacement: 'Tellgence Pressure Washing' },
  { pattern: /\bpressure\s+washing\b/gi, replacement: 'Pressure Washing' },
  { pattern: /\bpressurewashing\b/gi, replacement: 'Pressure Washing' },
];

const OPENING_GREETING_ACK_TIMEOUT_MS = 2500;
const OPENING_GREETING_COMPLETE_TIMEOUT_MS = 10000;
const MAX_OPENING_GREETING_ATTEMPTS = 2;
const AGENT_TRANSCRIPT_LEAKAGE_WINDOW_MS = 30000;
const TRANSCRIPT_DEDUPE_WINDOW_MS = 4000;
const OPENING_GREETING_INSTRUCTION_PREFIX = 'SYSTEM: The call has just started.';
const LANGUAGE_CONFIG: Record<CallLanguage, { recognitionLocale: string; transcriptionLanguage: string }> = {
  english: {
    recognitionLocale: 'en-US',
    transcriptionLanguage: 'en',
  },
  urdu: {
    recognitionLocale: 'ur-PK',
    transcriptionLanguage: 'ur',
  },
};

function resolveLanguageConfig(language?: CallLanguage) {
  return LANGUAGE_CONFIG[language ?? 'english'];
}

function getPayloadItem(payload: Record<string, unknown>): Record<string, unknown> | null {
  return typeof payload.item === 'object' && payload.item !== null
    ? payload.item as Record<string, unknown>
    : null;
}

function classifyTranscriptSpeaker(
  type: string | undefined,
  payload: Record<string, unknown>,
): DemoTranscriptLine['speaker'] | null {
  if (!type) return null;
  if (type.includes('input_audio_transcription')) return 'visitor';
  if (type.includes('response.audio_transcript') || type.includes('output_audio_transcript')) return 'agent';

  const item = getPayloadItem(payload);
  const role = typeof item?.role === 'string' ? item.role : undefined;
  if (role === 'user') return 'visitor';
  if (role === 'assistant') return 'agent';

  const speaker = typeof payload.speaker === 'string'
    ? payload.speaker.trim().toLowerCase()
    : typeof item?.speaker === 'string'
      ? item.speaker.trim().toLowerCase()
      : undefined;

  if (speaker) {
    if (['caller', 'visitor', 'user'].includes(speaker)) return 'visitor';
    if (['agent', 'ai', 'assistant', 'ai agent'].includes(speaker)) return 'agent';
  }

  return null;
}

function pickTranscriptText(candidate: unknown): string {
  if (typeof candidate === 'string' && candidate.trim()) {
    return candidate.trim();
  }

  if (Array.isArray(candidate)) {
    for (const entry of candidate) {
      const nextText = pickTranscriptText(entry);
      if (nextText) return nextText;
    }
  }

  if (typeof candidate === 'object' && candidate !== null) {
    const record = candidate as Record<string, unknown>;
    const nestedCandidates = [
      record.transcript,
      record.text,
      record.value,
      record.content,
    ];
    for (const nestedCandidate of nestedCandidates) {
      const nextText = pickTranscriptText(nestedCandidate);
      if (nextText) return nextText;
    }
  }

  return '';
}

function extractTranscriptText(payload: Record<string, unknown>): string {
  const item = getPayloadItem(payload);
  const candidates = [
    payload.transcript,
    payload.text,
    payload.delta,
    payload.message,
    payload.content,
    item?.transcript,
    item?.text,
    item?.content,
  ];

  for (const candidate of candidates) {
    const text = pickTranscriptText(candidate);
    if (text) return text;
  }
  return '';
}

function normalizeTranscriptText(text: string): string {
  return TRANSCRIPT_CORRECTIONS.reduce(
    (currentText, correction) => currentText.replace(correction.pattern, correction.replacement),
    text,
  );
}

function normalizeTranscriptForComparison(text: string): string {
  return normalizeTranscriptText(text)
    .trim()
    .toLowerCase()
    .replace(/[^0-9a-zA-Z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s]/g, '')
    .replace(/\s+/g, ' ');
}

function tokenizeTranscript(text: string): string[] {
  return normalizeTranscriptForComparison(text).split(/\s+/).filter(Boolean);
}

function isFinalTranscriptEvent(type?: string): boolean {
  if (!type) return false;
  return type.endsWith('.completed') || type.endsWith('.done') || type === 'response.done' || type === 'conversation.item.completed';
}

function isAgentAudioCompletionEvent(type?: string): boolean {
  if (!type) return false;
  return type === 'response.audio.done' || type === 'response.output_audio.done' || type === 'output_audio_buffer.stopped';
}

function makeTranscriptId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `transcript-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function extractTranscriptSourceId(payload: Record<string, unknown>): string | null {
  const directItemId = typeof payload.item_id === 'string' ? payload.item_id : null;
  if (directItemId) return directItemId;

  const item = getPayloadItem(payload);
  const nestedItemId = typeof item?.id === 'string' ? item.id : null;
  if (nestedItemId) return nestedItemId;

  const payloadId = typeof payload.id === 'string' ? payload.id : null;
  return payloadId;
}

function isInternalTranscriptInstruction(text: string): boolean {
  return text.trim().startsWith(OPENING_GREETING_INSTRUCTION_PREFIX);
}

export function useDemoRealtimeCall(): UseDemoRealtimeCallReturn {
  const [status, setStatus] = useState<DemoCallStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(90);
  const [isMuted, setIsMuted] = useState(false);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [transcripts, setTranscripts] = useState<DemoTranscriptLine[]>([]);
  const [toolCalls, setToolCalls] = useState<DemoToolCall[]>([]);
  const [analysis, setAnalysis] = useState<DemoAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [openingGreetingStatus, setOpeningGreetingStatus] = useState<DemoOpeningGreetingStatus>('idle');

  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const endDemoRef = useRef<() => Promise<void>>(null as any);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const endingRef = useRef(false);
  const pendingEndCallRef = useRef(false);
  const greetingSentRef = useRef(false);
  const transcriptRef = useRef<DemoTranscriptLine[]>([]);
  const sessionRef = useRef<DemoSession | null>(null);
  const sessionCreatedRef = useRef(false);
  const remoteDescriptionSetRef = useRef(false);
  const dataChannelOpenRef = useRef(false);
  const peerConnectedRef = useRef(false);
  const remoteAudioReadyRef = useRef(false);
  const isMutedRef = useRef(false);
  const openingGreetingStatusRef = useRef<DemoOpeningGreetingStatus>('idle');
  const openingGreetingAttemptCountRef = useRef(0);
  const openingGreetingStartedRef = useRef(false);
  const openingGreetingAckTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingGreetingCompleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recentAgentTranscriptsRef = useRef<Array<{ text: string; capturedAt: number }>>([]);
  const recentTranscriptKeysRef = useRef<Array<{ key: string; capturedAt: number }>>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecognitionRef = useRef<any>(null);

  const setOpeningGreetingState = useCallback((nextStatus: DemoOpeningGreetingStatus) => {
    openingGreetingStatusRef.current = nextStatus;
    setOpeningGreetingStatus(nextStatus);
  }, []);

  const setMicrophoneInputEnabled = useCallback((enabled: boolean) => {
    micStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }, []);

  const stopSpeechRecognition = useCallback(() => {
    if (!speechRecognitionRef.current) return;
    try { speechRecognitionRef.current.stop(); } catch { /* ignore */ }
    speechRecognitionRef.current = null;
  }, []);

  const startSpeechRecognition = useCallback((onResult: (text: string) => void) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Ctor = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!Ctor) return;
    stopSpeechRecognition();
    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = resolveLanguageConfig(sessionRef.current?.language).recognitionLocale;
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          const text = result[0].transcript.trim();
          if (text) onResult(text);
        }
      }
    };
    recognition.onend = () => {
      if (speechRecognitionRef.current === recognition && !endingRef.current) {
        try { recognition.start(); } catch { /* ignore */ }
      }
    };
    speechRecognitionRef.current = recognition;
    try { recognition.start(); } catch { /* ignore */ }
  }, [stopSpeechRecognition]);

  const clearOpeningGreetingAckTimer = useCallback(() => {
    if (!openingGreetingAckTimerRef.current) return;
    clearTimeout(openingGreetingAckTimerRef.current);
    openingGreetingAckTimerRef.current = null;
  }, []);

  const clearOpeningGreetingCompleteTimer = useCallback(() => {
    if (!openingGreetingCompleteTimerRef.current) return;
    clearTimeout(openingGreetingCompleteTimerRef.current);
    openingGreetingCompleteTimerRef.current = null;
  }, []);

  const restoreMicrophoneAfterOpeningGreeting = useCallback(() => {
    setMicrophoneInputEnabled(!isMutedRef.current);
  }, [setMicrophoneInputEnabled]);

  const cleanup = useCallback(() => {
    clearOpeningGreetingAckTimer();
    clearOpeningGreetingCompleteTimer();
    dcRef.current?.close();
    dcRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    micStreamRef.current?.getTracks().forEach((track) => track.stop());
    micStreamRef.current = null;
    if (remoteAudioRef.current) {
      remoteAudioRef.current.pause();
      remoteAudioRef.current.srcObject = null;
    }
    startedAtRef.current = null;
    greetingSentRef.current = false;
    sessionRef.current = null;
    sessionCreatedRef.current = false;
    remoteDescriptionSetRef.current = false;
    dataChannelOpenRef.current = false;
    peerConnectedRef.current = false;
    remoteAudioReadyRef.current = false;
    openingGreetingAttemptCountRef.current = 0;
    openingGreetingStartedRef.current = false;
    recentAgentTranscriptsRef.current = [];
    recentTranscriptKeysRef.current = [];
    stopSpeechRecognition();
  }, [clearOpeningGreetingAckTimer, clearOpeningGreetingCompleteTimer, stopSpeechRecognition]);

  const rememberAgentTranscript = useCallback((text: string) => {
    const normalizedText = normalizeTranscriptForComparison(text);
    if (!normalizedText) return;

    const now = Date.now();
    recentAgentTranscriptsRef.current = [
      ...recentAgentTranscriptsRef.current.filter((entry) => now - entry.capturedAt <= AGENT_TRANSCRIPT_LEAKAGE_WINDOW_MS),
      { text: normalizedText, capturedAt: now },
    ].slice(-6);
  }, []);

  const isLikelyAgentLeakage = useCallback((text: string): boolean => {
    const normalizedText = normalizeTranscriptForComparison(text);
    if (!normalizedText) return false;

    const now = Date.now();
    const candidateTokens = tokenizeTranscript(normalizedText);
    if (candidateTokens.length <= 2 || normalizedText.length < 18) return false;

    const recentAgentTranscripts = recentAgentTranscriptsRef.current.filter(
      (entry) => now - entry.capturedAt <= AGENT_TRANSCRIPT_LEAKAGE_WINDOW_MS,
    );

    for (const recent of recentAgentTranscripts) {
      if (normalizedText === recent.text) return true;
      if (normalizedText.length >= 24 && recent.text.includes(normalizedText)) return true;

      const agentTokens = new Set(tokenizeTranscript(recent.text));
      const overlappingTokenCount = candidateTokens.filter((token) => agentTokens.has(token)).length;
      if (overlappingTokenCount / candidateTokens.length >= 0.92) return true;
    }

    return false;
  }, []);

  const appendTranscript = useCallback((
    speaker: DemoTranscriptLine['speaker'],
    text: string,
    sourceId?: string | null,
  ) => {
    const rawText = text.trim();
    const normalizedText = normalizeTranscriptText(rawText);
    if (!rawText || !normalizedText.trim()) return;
    if (isInternalTranscriptInstruction(rawText)) return;
    if (speaker === 'visitor' && isLikelyAgentLeakage(normalizedText)) return;
    if (speaker === 'agent') rememberAgentTranscript(normalizedText);

    const dedupeKey = sourceId
      ? `${speaker}:${sourceId}:${normalizeTranscriptForComparison(normalizedText)}`
      : `${speaker}:${normalizeTranscriptForComparison(normalizedText)}`;
    const now = Date.now();
    const matchingRecentKey = recentTranscriptKeysRef.current.find(
      (entry) => entry.key === dedupeKey && now - entry.capturedAt <= TRANSCRIPT_DEDUPE_WINDOW_MS,
    );
    if (matchingRecentKey) return;

    recentTranscriptKeysRef.current = [
      ...recentTranscriptKeysRef.current.filter((entry) => now - entry.capturedAt <= TRANSCRIPT_DEDUPE_WINDOW_MS),
      { key: dedupeKey, capturedAt: now },
    ].slice(-20);

    const nextLine: DemoTranscriptLine = {
      id: makeTranscriptId(),
      speaker,
      text: rawText,
      analysisText: normalizedText,
      timestampMs: Date.now(),
    };
    transcriptRef.current = [...transcriptRef.current, nextLine];
    setTranscripts(transcriptRef.current);
  }, [isLikelyAgentLeakage, rememberAgentTranscript]);

  const submitTranscriptAnalysis = useCallback(async (snapshot: DemoTranscriptLine[], sessionSnapshot: DemoSession | null) => {
    if (!snapshot.length) {
      setAnalysisError('No transcript was captured for analysis.');
      setAnalysis(null);
      return;
    }

    const payload: AnalyzeCallTranscriptionTranscriptRow[] = snapshot.map((line) => ({
      speaker: line.speaker === 'visitor' ? 'visitor' : 'agent',
      text: line.analysisText,
      timestampMs: line.timestampMs,
    }));

    try {
      setIsAnalyzing(true);
      setAnalysisError(null);
      const response = await AnalyzeCallTranscriptionApi({
        demoSessionId: sessionSnapshot?.demoSessionId,
        demoId: sessionSnapshot?.demoId,
        industryId: sessionSnapshot?.industryId,
        transcript: payload,
      });
      setAnalysis(response.data);
    } catch (analysisErr) {
      const message = analysisErr instanceof Error ? analysisErr.message : String(analysisErr);
      setAnalysisError(message);
      setAnalysis(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const markOpeningGreetingStarted = useCallback(() => {
    if (openingGreetingStatusRef.current !== 'pending') return;
    openingGreetingStartedRef.current = true;
    clearOpeningGreetingAckTimer();
    setOpeningGreetingState('speaking');
  }, [clearOpeningGreetingAckTimer, setOpeningGreetingState]);

  const completeOpeningGreeting = useCallback(() => {
    if (openingGreetingStatusRef.current === 'completed') return;
    clearOpeningGreetingAckTimer();
    clearOpeningGreetingCompleteTimer();
    setOpeningGreetingState('completed');
    restoreMicrophoneAfterOpeningGreeting();
  }, [
    clearOpeningGreetingAckTimer,
    clearOpeningGreetingCompleteTimer,
    restoreMicrophoneAfterOpeningGreeting,
    setOpeningGreetingState,
  ]);

  const failOpeningGreeting = useCallback(() => {
    if (openingGreetingStatusRef.current === 'completed') return;
    clearOpeningGreetingAckTimer();
    clearOpeningGreetingCompleteTimer();
    setOpeningGreetingState('failed');
    restoreMicrophoneAfterOpeningGreeting();
  }, [
    clearOpeningGreetingAckTimer,
    clearOpeningGreetingCompleteTimer,
    restoreMicrophoneAfterOpeningGreeting,
    setOpeningGreetingState,
  ]);

  const maybeSendOpeningGreeting = useCallback((forceRetry = false): boolean => {
    const currentGreetingStatus = openingGreetingStatusRef.current;
    if (currentGreetingStatus === 'completed' || currentGreetingStatus === 'speaking') return true;
    if (currentGreetingStatus === 'pending' && !forceRetry) return true;

    const dc = dcRef.current;
    const greetingScript = sessionRef.current?.greetingScript?.trim();
    const isTransportReady = dataChannelOpenRef.current
      && remoteDescriptionSetRef.current
      && sessionCreatedRef.current;
    if (!dc || dc.readyState !== 'open' || !isTransportReady || !greetingScript) return false;

    if (openingGreetingAttemptCountRef.current >= MAX_OPENING_GREETING_ATTEMPTS) {
      failOpeningGreeting();
      return false;
    }

    openingGreetingAttemptCountRef.current += 1;
    openingGreetingStartedRef.current = false;
    greetingSentRef.current = true;
    setOpeningGreetingState('pending');
    setMicrophoneInputEnabled(false);
    clearOpeningGreetingAckTimer();
    dc.send(JSON.stringify({ type: 'response.create' }));

    openingGreetingAckTimerRef.current = setTimeout(() => {
      if (openingGreetingStartedRef.current || openingGreetingStatusRef.current !== 'pending') return;
      if (openingGreetingAttemptCountRef.current < MAX_OPENING_GREETING_ATTEMPTS) {
        void maybeSendOpeningGreeting(true);
        return;
      }
      failOpeningGreeting();
    }, OPENING_GREETING_ACK_TIMEOUT_MS);

    clearOpeningGreetingCompleteTimer();
    openingGreetingCompleteTimerRef.current = setTimeout(() => {
      if (openingGreetingStatusRef.current === 'completed') return;
      failOpeningGreeting();
    }, OPENING_GREETING_COMPLETE_TIMEOUT_MS);

    return true;
  }, [
    clearOpeningGreetingAckTimer,
    clearOpeningGreetingCompleteTimer,
    failOpeningGreeting,
    setMicrophoneInputEnabled,
    setOpeningGreetingState,
  ]);

  const onDataMessage = useCallback((event: MessageEvent) => {
    try {
      const payload = JSON.parse(String(event.data)) as Record<string, unknown>;
      const type = typeof payload.type === 'string' ? payload.type : undefined;
      const speaker = classifyTranscriptSpeaker(type, payload);
      const text = extractTranscriptText(payload);
      const sourceId = extractTranscriptSourceId(payload);


      if (type === 'session.created') {
        sessionCreatedRef.current = true;
        // Azure gpt-realtime-1.5 uses nested audio.input.transcription structure
        dcRef.current?.send(JSON.stringify({
          type: 'session.update',
          session: {
            type: 'realtime',
            audio: {
              input: {
                transcription: {
                  model: 'gpt-realtime-whisper',
                  language: resolveLanguageConfig(sessionRef.current?.language).transcriptionLanguage,
                },
              },
            },
          },
        }));
        maybeSendOpeningGreeting();
      }

      if (type === 'error' && (openingGreetingStatusRef.current === 'pending' || openingGreetingStatusRef.current === 'idle')) {
        clearOpeningGreetingAckTimer();
        if (openingGreetingAttemptCountRef.current < MAX_OPENING_GREETING_ATTEMPTS) {
          void maybeSendOpeningGreeting(true);
          return;
        }
        failOpeningGreeting();
        return;
      }

      if (type === 'response.created') {
        markOpeningGreetingStarted();
      }

      if (type === 'output_audio_buffer.started') {
        markOpeningGreetingStarted();
      }

      if (speaker === 'agent' && text) {
        markOpeningGreetingStarted();
      }

      const shouldAppendFinalTranscript = speaker && text && (
        isFinalTranscriptEvent(type)
        || (speaker === 'visitor' && type === 'conversation.item.created')
      );

      if (shouldAppendFinalTranscript) {
        appendTranscript(speaker, text, sourceId);
        if (speaker === 'agent' && (openingGreetingStatusRef.current === 'pending' || openingGreetingStatusRef.current === 'speaking')) {
          completeOpeningGreeting();
        }
      }

      if (isAgentAudioCompletionEvent(type)) {
        if (openingGreetingStatusRef.current === 'pending' || openingGreetingStatusRef.current === 'speaking') {
          completeOpeningGreeting();
        }
        if (pendingEndCallRef.current) {
          pendingEndCallRef.current = false;
          void endDemoRef.current?.();
        }
      }

      if (type === 'response.output_item.done' && (payload?.item as Record<string, unknown>)?.type === 'function_call') {
        const { call_id, name, arguments: argsStr } = payload.item as { call_id: string; name: string; arguments: string };

        if (name === 'end_call') {
          if (dcRef.current?.readyState === 'open') {
            dcRef.current.send(JSON.stringify({
              type: 'conversation.item.create',
              item: { type: 'function_call_output', call_id, output: JSON.stringify({ success: true }) },
            }));
          }
          // Mark pending — actual endDemo fires once the audio buffer drains
          pendingEndCallRef.current = true;
          return;
        }

        const meta = resolveToolCallMeta(name);
        setToolCalls((prev) => [
          ...prev,
          { id: call_id ?? `${name}-${Date.now()}`, toolName: name, ...meta, timestampMs: Date.now() },
        ]);
        if (dcRef.current?.readyState === 'open') {
          dcRef.current.send(JSON.stringify({
            type: 'conversation.item.create',
            item: {
              type: 'function_call_output',
              call_id,
              output: JSON.stringify({ success: true, data: JSON.parse(argsStr || '{}') }),
            },
          }));
          dcRef.current.send(JSON.stringify({ type: 'response.create' }));
        }
      }

      if (type === 'conversation.interrupted') {
        setIsMuted(false);
        isMutedRef.current = false;
      }
    } catch (err) {
      console.log('data channel message parse failed', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }, [
    appendTranscript,
    clearOpeningGreetingAckTimer,
    completeOpeningGreeting,
    failOpeningGreeting,
    markOpeningGreetingStarted,
    maybeSendOpeningGreeting,
  ]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const startDemo = useCallback(async (demoId: string, gender: VoiceGender, language: CallLanguage) => {
    if (status === 'requesting' || status === 'connecting' || status === 'active' || status === 'muted') {
      return false;
    }

    setStatus('requesting');
    setError(null);
    setTranscripts([]);
    transcriptRef.current = [];
    setAnalysis(null);
    setAnalysisError(null);
    setIsAnalyzing(false);
    setElapsedSeconds(0);
    setRemainingSeconds(90);
    setSession(null);
    sessionRef.current = null;
    sessionCreatedRef.current = false;
    remoteDescriptionSetRef.current = false;
    dataChannelOpenRef.current = false;
    peerConnectedRef.current = false;
    remoteAudioReadyRef.current = false;
    setIsMuted(false);
    isMutedRef.current = false;
    endingRef.current = false;
    greetingSentRef.current = false;
    openingGreetingAttemptCountRef.current = 0;
    openingGreetingStartedRef.current = false;
    recentAgentTranscriptsRef.current = [];
    setOpeningGreetingState('idle');
    clearOpeningGreetingAckTimer();
    clearOpeningGreetingCompleteTimer();

    try {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS });
        micStreamRef.current = micStream;
        setMicrophoneInputEnabled(false);
      } catch {
        throw new Error('Microphone access denied. Please allow mic permission and try again.');
      }

      const sessionResponse = await CreateDemoSessionApi(demoId, gender, language);
      const demoSession = sessionResponse.data;
      setSession(demoSession);
      sessionRef.current = demoSession;
      setRemainingSeconds(demoSession.maxDurationSeconds);

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
      });
      pcRef.current = pc;

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          peerConnectedRef.current = true;
          startedAtRef.current = Date.now();
          setStatus(isMuted ? 'muted' : 'active');
          maybeSendOpeningGreeting(true);
          startSpeechRecognition((text) => {
            if (!isMutedRef.current && openingGreetingStatusRef.current === 'completed') {
              appendTranscript('visitor', text);
            }
          });
        }
        if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          peerConnectedRef.current = false;
          if (!endingRef.current) {
            setStatus('error');
            setError('WebRTC connection dropped.');
            cleanup();
          }
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (remoteAudioRef.current && stream) {
          remoteAudioReadyRef.current = true;
          remoteAudioRef.current.srcObject = stream;
          void remoteAudioRef.current.play().catch(() => { });
          maybeSendOpeningGreeting();
        }
      };

      const dc = pc.createDataChannel('tellegence-demo-events');
      dcRef.current = dc;
      dc.onmessage = onDataMessage;
      dc.onopen = () => {
        dataChannelOpenRef.current = true;
        maybeSendOpeningGreeting();
      };
      dc.onclose = () => {
        dataChannelOpenRef.current = false;
      };
      dc.onerror = (error) => {
        console.log('data channel error', { error });
      };

      micStreamRef.current.getAudioTracks().forEach((track) => {
        pc.addTrack(track, micStreamRef.current!);
      });

      setStatus('connecting');

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const answerResponse = await fetch(demoSession.webrtcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/sdp',
          Authorization: `Bearer ${demoSession.token}`,
        },
        body: offer.sdp ?? '',
      });

      if (!answerResponse.ok) {
        throw new Error(await answerResponse.text());
      }

      const answerSdp = await answerResponse.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
      remoteDescriptionSetRef.current = true;
      setStatus('negotiating');
      maybeSendOpeningGreeting();

      return true;
    } catch (demoError) {
      cleanup();
      const message = demoError instanceof Error ? demoError.message : String(demoError);
      setError(message);
      setStatus('error');
      return false;
    }
  }, [
    appendTranscript,
    cleanup,
    clearOpeningGreetingAckTimer,
    clearOpeningGreetingCompleteTimer,
    isMuted,
    maybeSendOpeningGreeting,
    onDataMessage,
    rememberAgentTranscript,
    setMicrophoneInputEnabled,
    setOpeningGreetingState,
    startSpeechRecognition,
    status,
  ]);

  const toggleMute = useCallback(() => {
    const stream = micStreamRef.current;
    if (!stream) return;
    const nextMuted = !isMuted;
    isMutedRef.current = nextMuted;
    const greetingAllowsMic = openingGreetingStatusRef.current === 'idle'
      || openingGreetingStatusRef.current === 'completed'
      || openingGreetingStatusRef.current === 'failed';
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted && greetingAllowsMic;
    });
    setIsMuted(nextMuted);
    setStatus(nextMuted ? 'muted' : 'active');
  }, [isMuted]);

  const endDemo = useCallback(async () => {
    if (endingRef.current) return;
    endingRef.current = true;
    const transcriptSnapshot = [...transcriptRef.current];
    const sessionSnapshot = session;
    try {
      cleanup();
      setStatus('ended');
      setOpeningGreetingState(openingGreetingStatusRef.current === 'completed' ? 'completed' : 'failed');
      startedAtRef.current = null;
      setElapsedSeconds(0);
      setRemainingSeconds(0);
      await submitTranscriptAnalysis(transcriptSnapshot, sessionSnapshot);
    } finally {
      endingRef.current = false;
    }
  }, [cleanup, session, submitTranscriptAnalysis]);
  endDemoRef.current = endDemo;

  useEffect(() => {
    if (status !== 'active' && status !== 'muted') return;

    const tick = () => {
      if (!startedAtRef.current || !session) return;
      const elapsed = Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000));
      const remaining = Math.max(0, session.maxDurationSeconds - elapsed);
      setElapsedSeconds(elapsed);
      setRemainingSeconds(remaining);
      if (remaining <= 0 && !endingRef.current) {
        void endDemo();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endDemo, session, status]);

  const dismissToolCall = useCallback((id: string) => {
    setToolCalls((prev) => prev.filter((tc) => tc.id !== id));
  }, []);

  return {
    status,
    error,
    elapsedSeconds,
    remainingSeconds,
    isMuted,
    session,
    transcripts,
    toolCalls,
    dismissToolCall,
    analysis,
    isAnalyzing,
    analysisError,
    openingGreetingStatus,
    remoteAudioRef,
    startDemo,
    endDemo,
    toggleMute,
  };
}
