'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Sparkles,
} from 'lucide-react';

import NavBar from '@/components/lp-components/navbar';
import { AiDiagnosticPanel as SharedAiDiagnosticPanel } from '@/components/shared/ai-diagnostic-panel';
import { useDemoOptions } from '@/hooks/use-demo-options';
import { useDemoRealtimeCall } from '@/hooks/use-demo-realtime-call';
import { cn } from '@/utils/helpers/lib';
import {
  DEMO_SCENARIO_ICON_BY_ID,
  getDemoIndustryMeta,
  getDemoLaneRoute,
} from '@/features/demo/demo-config';
import { VoiceSelectionModal } from './voice-selection-modal';
import type { CallLanguage, DemoIndustryId, VoiceGender } from '@/utils/interfaces/api/demo';
import { ToolCallToastStack } from './tool-call-toast';

const DEMO_BADGE_CLASS_NAME =
  'inline-flex items-center rounded-full border border-[#FC3726]/25 bg-[#FC3726]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb8ab]';

function formatVoiceGender(gender: VoiceGender) {
  return gender === 'male' ? 'Male' : 'Female';
}

function formatCallLanguage(language: CallLanguage) {
  return language === 'urdu' ? 'Urdu' : 'English';
}

function TranscriptBubble({
  speaker,
  text,
  label,
}: {
  speaker: 'visitor' | 'agent';
  text: string;
  label: string;
}) {
  const isVisitor = speaker === 'visitor';

  return (
    <div className={cn('flex', isVisitor ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[88%] rounded-2xl border px-4 py-3 text-sm leading-relaxed',
          isVisitor
            ? 'rounded-tr-sm border-white/10 bg-white/[0.06] text-white'
            : 'rounded-tl-sm border-teal-400/20 bg-teal-400/10 text-white',
        )}
      >
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">
          {label}
        </p>
        <p dir="auto" className="whitespace-pre-wrap">
          {text}
        </p>
      </div>
    </div>
  );
}

function ConnectingLoader({ status, openingGreetingStatus }: { status: string; openingGreetingStatus: string }) {
  const steps = [
    { key: 'requesting', label: 'Checking microphone access' },
    { key: 'connecting', label: 'Connecting to the agent' },
    { key: 'negotiating', label: 'Establishing voice channel' },
    { key: 'greeting', label: 'Almost there' },
  ];

  const activeIndex =
    status === 'requesting' ? 0
    : status === 'connecting' ? 1
    : status === 'negotiating' ? 2
    : (openingGreetingStatus === 'pending' || openingGreetingStatus === 'speaking') ? 3
    : -1;

  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center gap-8 rounded-2xl border border-white/10 bg-black/20 px-6 py-10">
      {/* Animated ring */}
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400/20" />
        <span className="absolute inline-flex h-14 w-14 animate-ping rounded-full bg-teal-400/15 [animation-delay:0.4s]" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-teal-400/30 bg-teal-400/10">
          <PhoneCall className="h-7 w-7 text-teal-300" />
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex w-full max-w-xs flex-col gap-3">
        {steps.map((step, i) => {
          const isDone = i < activeIndex;
          const isActive = i === activeIndex;
          return (
            <div key={step.key} className="flex items-center gap-3">
              <div className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-all duration-500',
                isDone ? 'border-teal-400 bg-teal-400 text-[#07120f]'
                : isActive ? 'border-teal-400/70 bg-teal-400/15 text-teal-300'
                : 'border-white/15 bg-white/5 text-white/30',
              )}>
                {isDone ? '✓' : i + 1}
              </div>
              <span className={cn(
                'text-sm transition-all duration-500',
                isDone ? 'text-teal-300/80'
                : isActive ? 'font-medium text-white'
                : 'text-white/30',
              )}>
                {step.label}
                {isActive && (
                  <span className="ml-1 inline-flex gap-0.5">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="inline-block h-1 w-1 animate-bounce rounded-full bg-teal-400"
                        style={{ animationDelay: `${d * 0.18}s` }}
                      />
                    ))}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TranscriptState({ status }: { status: string }) {
  const message = {
    idle: 'Start the call to begin the live transcript.',
    requesting: 'Setting up your microphone...',
    connecting: 'Reaching the voice agent...',
    negotiating: 'Securing the voice channel...',
    greeting: 'Agent is joining the call...',
    active: 'Transcript will appear here as the call progresses.',
    muted: 'Transcript will appear here as the call progresses.',
    ended: 'The call has ended. The transcript stays visible below.',
    error: 'Something went wrong. Start the call again to retry.',
  }[status] ?? 'Transcript will appear here as the call progresses.';

  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.04] p-5 text-sm text-white/60">
      {message}
    </div>
  );
}

export function DemoCallScreen({
  industryId,
  demoId,
}: {
  industryId: DemoIndustryId;
  demoId: string;
}) {
  const { data, isLoading, isError, refetch } = useDemoOptions();
  const [voiceSelectionOpen, setVoiceSelectionOpen] = useState(false);
  const [voiceGender, setVoiceGender] = useState<VoiceGender | ''>('');
  const [callLanguage, setCallLanguage] = useState<CallLanguage | ''>('');
  const selectedOption = useMemo(
    () => (data?.data ?? []).find((option) => option.id === demoId && option.industryId === industryId) ?? null,
    [data?.data, demoId, industryId],
  );
  const laneMeta = getDemoIndustryMeta(industryId);
  const ScenarioIcon = selectedOption ? DEMO_SCENARIO_ICON_BY_ID[selectedOption.id] : null;

  const {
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
  } = useDemoRealtimeCall();

  const openVoiceSelection = () => {
    if (!selectedOption) return;
    setVoiceSelectionOpen(true);
  };

  const startWithVoiceSelection = () => {
    if (!selectedOption || !voiceGender || !callLanguage) return;
    setVoiceSelectionOpen(false);
    void startDemo(selectedOption.id, voiceGender, callLanguage);
  };

  const isLive = status === 'active' || status === 'muted';
  const showStartScreen = status === 'idle' && transcripts.length === 0 && !session;
  const isGreetingActive = openingGreetingStatus === 'pending' || openingGreetingStatus === 'speaking';
  const transcriptStateStatus = isGreetingActive ? 'greeting' : status;
  const showConnectingLoader = (
    status === 'requesting'
    || status === 'connecting'
    || status === 'negotiating'
    || ((status === 'active' || status === 'muted') && openingGreetingStatus === 'idle' && transcripts.length === 0)
    || (isGreetingActive && transcripts.length === 0)
  );

  const transcriptLabel = selectedOption?.industry ?? session?.industry ?? laneMeta.label;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07120f] text-white">
      <NavBar />
      <ToolCallToastStack toolCalls={toolCalls} onDismiss={dismissToolCall} />
      <VoiceSelectionModal
        open={voiceSelectionOpen}
        voiceGender={voiceGender}
        language={callLanguage}
        onCancel={() => setVoiceSelectionOpen(false)}
        onConfirm={startWithVoiceSelection}
        onGenderChange={setVoiceGender}
        onLanguageChange={setCallLanguage}
      />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: [
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '32px 32px',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[linear-gradient(180deg,rgba(45,212,191,0.14)_0%,rgba(7,18,15,0)_72%)]" />

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-16 pt-28 sm:px-6 md:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href={getDemoLaneRoute(industryId)} className="inline-flex items-center gap-2 text-sm text-white/68 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to scenarios
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/72">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            <span>Tellgence</span>
            <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
          </span>
        </div>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.34)] backdrop-blur-xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/45">Live transcript</p>
                <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  {selectedOption?.label ?? 'Select a scenario'}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/68">
                  {selectedOption?.description ?? 'Choose a scenario to begin the call.'}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/72">
                  {transcriptLabel}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/72">
                  {remainingSeconds}s left
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/72">
                  {elapsedSeconds}s elapsed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/8 bg-black/20 p-4">
              <div className="flex items-center gap-3">
                <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10', isLive ? 'bg-teal-400 text-[#07120f]' : 'bg-white/8 text-white/75')}>
                  <Mic className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {isLive
                      ? 'Live — speak naturally'
                      : showConnectingLoader
                        ? 'Connecting...'
                        : status === 'ended'
                          ? 'Call ended'
                          : status === 'error'
                            ? 'Connection failed'
                            : 'Ready when you are'}
                  </p>
                  <p className="text-xs text-white/56">
                    {session
                      ? `${session.industry} · Voice ${session.voice} · ${formatVoiceGender(session.gender)} · ${formatCallLanguage(session.language)} · ${session.maxDurationSeconds}s`
                      : 'Press Start call to begin'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {showConnectingLoader ? null
                  : (status === 'idle' || status === 'error' || status === 'ended') && !showStartScreen ? (
                  <button
                    type="button"
                    onClick={openVoiceSelection}
                    disabled={!selectedOption || isLoading}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#07120f] transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {status === 'ended' ? 'Call again' : status === 'error' ? 'Retry' : 'Start call'}
                  </button>
                ) : isLive ? (
                  <>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                        isMuted ? 'bg-amber-500/20 text-amber-100 hover:bg-amber-500/30' : 'bg-white/10 text-white hover:bg-white/15',
                      )}
                    >
                      {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      {isMuted ? 'Unmute' : 'Mute'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void endDemo()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#e35d4b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#cc513f]"
                    >
                      End
                      <PhoneOff className="h-4 w-4" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {error}
              </div>
            )}

            {isLoading && !selectedOption ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm text-white/70">
                Loading scenario details...
              </div>
            ) : null}

            <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

            {showStartScreen ? (
              <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/20 px-6 py-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-300/25 bg-teal-300/12 text-teal-100">
                  <PhoneCall className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-white">
                  {selectedOption?.label ?? 'Select a scenario'}
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
                  {selectedOption ? selectedOption.description : 'Choose a scenario from the list to get started.'}
                </p>
                <button
                  type="button"
                  onClick={openVoiceSelection}
                  disabled={!selectedOption || isLoading}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#07120f] transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <PhoneCall className="h-4 w-4" />
                  Start call
                </button>
              </div>
            ) : showConnectingLoader ? (
              <ConnectingLoader status={status} openingGreetingStatus={openingGreetingStatus} />
            ) : (
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1 custom-scrollbar">
                {transcripts.length === 0 ? (
                  <TranscriptState status={transcriptStateStatus} />
                ) : (
                  <>
                    {transcripts.map((line) => (
                      <TranscriptBubble
                        key={line.id}
                        speaker={line.speaker}
                        text={line.text}
                        label={line.speaker === 'visitor' ? 'You' : `${transcriptLabel} agent`}
                      />
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {analysisError && (
              <div className="rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {analysisError}
              </div>
            )}

            <SharedAiDiagnosticPanel
              callSummary={analysis?.callSummary ?? null}
              outcome={analysis?.outcome ?? null}
              aiDiagnostic={analysis?.aiDiagnostic ?? null}
              isLoading={isAnalyzing}
              loadingTitle="Analyzing call transcript"
              loadingDescription="The summary and AI diagnostic report will appear here once the call ends."
              emptyTitle={isLive ? 'Analysis will appear after the call ends.' : 'No analysis yet'}
              emptyDescription={isLive ? 'We keep the right side quiet during the live call, then submit the transcript after the session ends.' : 'Start the call to generate a report from the transcript.'}
              showSummaryCard
            />

            {!selectedOption && !isLoading && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/70">
                This scenario could not be found in the selected lane.
              </div>
            )}

            {isError && (
              <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-100">
                Could not load scenario details. Try refreshing the page.
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-red-300/30 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
                >
                  Retry
                </button>
              </div>
            )}

            {ScenarioIcon && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/70">
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10', getDemoIndustryMeta(industryId).iconWrapClass)}>
                    <ScenarioIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{selectedOption?.label}</p>
                    <p className="text-xs text-white/56">{selectedOption?.industry}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
