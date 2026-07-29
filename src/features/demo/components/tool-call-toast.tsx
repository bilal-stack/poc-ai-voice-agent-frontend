'use client';

import { useEffect, useRef } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { cn } from '@/utils/helpers/lib';

export interface DemoToolCall {
  id: string;
  toolName: string;
  label: string;
  description: string;
  timestampMs: number;
}

const TOOL_LABELS: Record<string, { label: string; description: string }> = {
  block_card:                 { label: 'Card Blocked',              description: 'The card has been successfully blocked. No further transactions will be processed.' },
  open_dispute:               { label: 'Dispute Opened',            description: 'A dispute case has been created and is now under review.' },
  lock_account:               { label: 'Account Locked',            description: 'The account has been temporarily locked as a precautionary measure.' },
  schedule_payment:           { label: 'Payment Scheduled',         description: 'The bill payment has been queued and will be processed on the due date.' },
  book_loan_appointment:      { label: 'Appointment Booked',        description: 'A loan consultation has been scheduled. A banker will confirm the details.' },
  check_eligibility:          { label: 'Eligibility Checked',       description: 'Insurance eligibility and benefits have been verified for this member.' },
  book_appointment:           { label: 'Appointment Confirmed',     description: 'Your healthcare appointment has been booked. Confirmation details will follow.' },
  submit_claim_inquiry:       { label: 'Inquiry Submitted',         description: 'Your billing inquiry has been logged and will be reviewed by the billing team.' },
  explain_service_restriction:{ label: 'Restriction Noted',         description: 'Service restriction details have been recorded and communicated.' },
  initiate_balance_transfer:  { label: 'Transfer Initiated',        description: 'Your balance transfer request has been submitted. Processing time depends on the receiving bank.' },
  log_payment_issue:          { label: 'Issue Logged',              description: 'Your payment issue has been recorded and will be investigated.' },
  submit_fraud_report:        { label: 'Fraud Report Filed',        description: 'A fraud report has been submitted. Your account safety team will follow up.' },
  register_complaint:         { label: 'Complaint Registered',      description: 'Your complaint has been formally documented and will be reviewed through the proper process.' },
  create_pressure_washing_quote:   { label: 'Estimate Created',      description: 'A pressure washing estimate has been recorded for follow-up and review.' },
  book_pressure_washing_service:   { label: 'Service Booked',       description: 'The pressure washing visit has been scheduled and the appointment details are set.' },
};

function Toast({
  toolCall,
  onDismiss,
}: {
  toolCall: DemoToolCall;
  onDismiss: (id: string) => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => onDismiss(toolCall.id), 6000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toolCall.id, onDismiss]);

  return (
    <div
      className={cn(
        'flex w-[340px] items-start gap-3 rounded-2xl border border-teal-400/20 bg-[#0d1f1a] px-4 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]',
        'animate-in slide-in-from-right-4 fade-in duration-300',
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-400/15">
        <CheckCircle2 className="h-4 w-4 text-teal-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{toolCall.label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-white/60">{toolCall.description}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toolCall.id)}
        className="mt-0.5 shrink-0 rounded-lg p-1 text-white/40 transition-colors hover:bg-white/8 hover:text-white/70"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ToolCallToastStack({
  toolCalls,
  onDismiss,
}: {
  toolCalls: DemoToolCall[];
  onDismiss: (id: string) => void;
}) {
  if (toolCalls.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {toolCalls.map((tc) => (
        <div key={tc.id} className="pointer-events-auto">
          <Toast toolCall={tc} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}

export function resolveToolCallMeta(toolName: string): { label: string; description: string } {
  return TOOL_LABELS[toolName] ?? { label: 'Action Completed', description: `The agent executed: ${toolName.replace(/_/g, ' ')}.` };
}
