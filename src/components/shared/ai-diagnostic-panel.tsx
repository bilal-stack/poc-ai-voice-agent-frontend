'use client';

import { useState } from 'react';
import { Brain, Check, ChevronDown, ChevronUp, Loader2, Phone, TrendingUp, Zap, FileText } from 'lucide-react';

import type { AiDiagnostic, AiDiagnosticPhase, CallMetadata } from '@/utils/interfaces/api/ai-diagnostic';
import { cn } from '@/utils/helpers/lib';

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-[#E8EDE9]', className)} />;
}

function sentimentColor(s: string | null | undefined) {
  const value = (s ?? '').toLowerCase();
  if (value === 'positive') return 'text-[#185F49]';
  if (value === 'negative') return 'text-[#C94820]';
  return 'text-[#6B7A6D]';
}

const OUTCOME_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  booked: { bg: 'bg-[#E8F1FB]', text: 'text-[#2B4A7C]', border: 'border-[#6B9BD4]' },
  resolved: { bg: 'bg-[#E8F5ED]', text: 'text-[#185F49]', border: 'border-[#6BBF8A]' },
  completed: { bg: 'bg-[#E8F5ED]', text: 'text-[#185F49]', border: 'border-[#6BBF8A]' },
  escalated: { bg: 'bg-[#FFF8D8]', text: 'text-[#846600]', border: 'border-[#E2CD73]' },
  unresolved: { bg: 'bg-[#FEF3EE]', text: 'text-[#9E2F2F]', border: 'border-[#ECA59E]' },
};

function outcomeBadgeStyle(outcome: string | null | undefined) {
  const key = (outcome ?? '').toLowerCase().replace(/\s+/g, '_');
  return OUTCOME_STYLES[key] ?? { bg: 'bg-[#F5F6F3]', text: 'text-[#6B7A6D]', border: 'border-[#BFC4B9]' };
}

function formatCallSummaryLabel(phase: string) {
  return phase === 'call_summary' ? 'Call Summary' : phase;
}

function PhaseRow({ phase, isLast }: { phase: AiDiagnosticPhase; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const normalized = phase.status.toLowerCase().replace(/\s+/g, '_');
  const isDone = normalized === 'done' || normalized === 'completed';
  const isActive = normalized === 'active' || normalized === 'in_progress';
  const hasDetails = !!phase.details;
  const label = formatCallSummaryLabel(phase.phase);

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
            isDone ? 'border-[#185F49] bg-[#185F49]' : isActive ? 'border-[#E05C30] bg-white' : 'border-[#D5DAD7] bg-white',
          )}
        >
          {isDone ? (
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          ) : isActive ? (
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E05C30]" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-[#D5DAD7]" />
          )}
        </div>
        {!isLast && <div className={cn('my-1 w-px flex-1', isDone ? 'bg-[#185F49]' : 'bg-[#D5DAD7]')} style={{ minHeight: 20 }} />}
      </div>

      <div className={cn('min-w-0 flex-1', !isLast && 'pb-3')}>
        <button
          type="button"
          onClick={() => hasDetails && setExpanded((value) => !value)}
          className={cn('flex w-full items-center justify-between gap-2 text-left', hasDetails && 'cursor-pointer')}
        >
          <span
            className={cn(
              'text-sm font-medium leading-snug',
              isDone ? 'text-[#0B1610]' : isActive ? 'text-[#E05C30]' : 'text-[#9EA89F]',
            )}
          >
            {label}
          </span>
          {hasDetails && (expanded ? <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#9EA89F]" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#9EA89F]" />)}
        </button>

        {expanded && phase.details && (
          <div className="mt-2 space-y-2 rounded-xl border border-[#EDF0E8] bg-white p-3 text-xs text-[#6B7A6D]">
            {phase.details.callerIntent && (
              <p>
                <span className="font-semibold text-[#0B1610]">Intent: </span>
                {phase.details.callerIntent}
              </p>
            )}
            {phase.details.reasoning && (
              <p>
                <span className="font-semibold text-[#0B1610]">Reasoning: </span>
                {phase.details.reasoning}
              </p>
            )}
            {phase.details.evidence?.map((evidence, index) => (
              <p key={index} className="border-l-2 border-[#4E7059] pl-2 italic">
                "{evidence}"
              </p>
            ))}
            {phase.details.actionItems?.map((action, index) => (
              <p key={index} className="flex items-start gap-1">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#4E7059]" strokeWidth={3} />
                {action}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] p-5">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2EF]">
          <Loader2 className="h-4 w-4 animate-spin text-[#4E7059]" strokeWidth={2} />
        </div>
        <h3 className="font-semibold text-[#0B1610]">{title}</h3>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#6B7A6D]">{description}</p>
      <div className="mt-4 space-y-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    </div>
  );
}

type AiDiagnosticPanelProps = {
  aiDiagnostic?: AiDiagnostic | null;
  callSummary?: string | null;
  outcome?: string | null;
  callMetadata?: CallMetadata | null;
  isLoading?: boolean;
  loadingTitle?: string;
  loadingDescription?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  showSummaryCard?: boolean;
  className?: string;
};

export function AiDiagnosticPanel({
  aiDiagnostic,
  callSummary,
  outcome,
  callMetadata,
  isLoading = false,
  loadingTitle = 'Analyzing transcript',
  loadingDescription = 'The report will appear as soon as the transcript analysis completes.',
  emptyTitle = 'No analysis yet',
  emptyDescription = 'The AI analysis will appear here once the call ends.',
  showSummaryCard = false,
  className,
}: AiDiagnosticPanelProps) {
  const sentiment = aiDiagnostic?.sentimentAnalysisReport;
  const customer = sentiment?.byParticipant?.customer;
  const hasSummaryCard = showSummaryCard && Boolean(callSummary?.trim());
  const hasContent = hasSummaryCard || Boolean(aiDiagnostic) || Boolean(callMetadata);

  if (isLoading) {
    return <LoadingState title={loadingTitle} description={loadingDescription} />;
  }

  if (!hasContent) {
    return (
      <div className={cn('flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] py-14 text-center', className)}>
        <Brain className="h-8 w-8 text-[#D4DAD5]" strokeWidth={1.5} />
        <p className="text-sm text-[#9EA89F]">{emptyTitle}</p>
        <p className="max-w-sm text-sm leading-relaxed text-[#B0B7AE]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {hasSummaryCard && callSummary && (
        <div className="rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2EF]">
              <FileText className="h-4 w-4 text-[#4E7059]" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-[#0B1610]">Call Summary</h3>
            {outcome && (
              <span
                className={cn(
                  'ml-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
                  outcomeBadgeStyle(outcome).bg,
                  outcomeBadgeStyle(outcome).text,
                  outcomeBadgeStyle(outcome).border,
                )}
              >
                {outcome}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-[#0B1610] md:text-base">{callSummary}</p>
        </div>
      )}

      {sentiment?.overall && (
        <div className="rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2EF]">
              <TrendingUp className="h-4 w-4 text-[#4E7059]" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-[#0B1610]">Sentiment Analysis</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#EDF0E8] bg-white p-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9EA89F]">Overall</p>
              <p className={cn('mt-0.5 text-lg font-bold capitalize', sentimentColor(sentiment.overall.sentiment))}>
                {sentiment.overall.sentiment}
              </p>
              <p className="text-xs text-[#9EA89F]">{Math.round(sentiment.overall.confidence * 100)}% confidence</p>
            </div>

            {customer && (
              <div className="rounded-xl border border-[#EDF0E8] bg-white p-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9EA89F]">Customer</p>
                <p className="mt-0.5 text-sm font-semibold capitalize text-[#0B1610]">{customer.dominantEmotion ?? '-'}</p>
                <span
                  className={cn(
                    'mt-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                    customer.escalationRisk === 'low'
                      ? 'bg-[#E8F5ED] text-[#185F49]'
                      : customer.escalationRisk === 'high'
                        ? 'bg-[#FEF3EE] text-[#C94820]'
                        : 'bg-[#FFF8D8] text-[#846600]',
                  )}
                >
                  {customer.escalationRisk ?? '-'} risk
                </span>
              </div>
            )}
          </div>

          {sentiment.resolutionSentiment && (
            <p className="mt-3 text-xs text-[#6B7A6D]">
              Resolution:{' '}
              <span className="font-medium capitalize text-[#0B1610]">
                {sentiment.resolutionSentiment.replace(/_/g, ' ')}
              </span>
            </p>
          )}
        </div>
      )}

      {aiDiagnostic && aiDiagnostic.diagnosis.length > 0 && (
        <div className="rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2EF]">
              <Zap className="h-4 w-4 text-[#4E7059]" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-[#0B1610]">Call Progress</h3>
            <span className="ml-auto text-xs text-[#9EA89F]">
              {aiDiagnostic.diagnosis.filter((phase) => phase.status.toLowerCase().includes('complet') || phase.status.toLowerCase() === 'done').length}/{aiDiagnostic.diagnosis.length} phases
            </span>
          </div>

          <div>
            {aiDiagnostic.diagnosis.map((phase, index) => (
              <PhaseRow key={`${phase.phase}-${index}`} phase={phase} isLast={index === aiDiagnostic.diagnosis.length - 1} />
            ))}
          </div>
        </div>
      )}

      {callMetadata && (
        <div className="rounded-2xl border border-[#BFC4B9] bg-[#FAFBF8] p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2EF]">
              <Phone className="h-4 w-4 text-[#4E7059]" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-[#0B1610]">Call Details</h3>
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['Call SID', callMetadata.callSid],
              ['Direction', callMetadata.direction],
              ['Caller Number', callMetadata.callerNumber],
              ['Dialed Number', callMetadata.dialedNumber],
              ['Handled By', 'None'],
            ].map(([label, value]) => (value ? (
              <div key={label} className="flex items-center justify-between gap-2">
                <dt className="text-[#9EA89F]">{label}</dt>
                <dd className="text-right font-medium text-[#0B1610]">{value}</dd>
              </div>
            ) : null))}
          </dl>
        </div>
      )}
    </div>
  );
}
