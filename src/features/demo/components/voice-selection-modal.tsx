'use client';

import { useEffect, type MouseEvent } from 'react';
import { Globe, Languages, Mars, Venus, X } from 'lucide-react';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/utils/helpers/lib';
import type { CallLanguage, VoiceGender } from '@/utils/interfaces/api/demo';

const VOICE_OPTIONS: Array<{
  value: VoiceGender;
  label: string;
  pronouns: string;
  description: string;
  icon: typeof Mars;
}> = [
  {
    value: 'male',
    label: 'Male voice',
    pronouns: 'he / him',
    description: 'Use a steady male voice for the entire call.',
    icon: Mars,
  },
  {
    value: 'female',
    label: 'Female voice',
    pronouns: 'she / her',
    description: 'Use a steady female voice for the entire call.',
    icon: Venus,
  },
];

const LANGUAGE_OPTIONS: Array<{
  value: CallLanguage;
  label: string;
  description: string;
  icon: typeof Globe;
}> = [
  {
    value: 'urdu',
    label: 'Urdu',
    description: 'Keep the call and transcription in natural Pakistani Urdu.',
    icon: Languages,
  },
  {
    value: 'english',
    label: 'English',
    description: 'Keep the call and transcription in natural conversational English.',
    icon: Globe,
  },
];

type VoiceSelectionModalProps = {
  open: boolean;
  voiceGender: VoiceGender | '';
  language: CallLanguage | '';
  isSubmitting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onGenderChange: (value: VoiceGender) => void;
  onLanguageChange: (value: CallLanguage) => void;
};

export function VoiceSelectionModal({
  open,
  voiceGender,
  language,
  isSubmitting = false,
  onCancel,
  onConfirm,
  onGenderChange,
  onLanguageChange,
}: VoiceSelectionModalProps) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onCancel, open]);

  if (!open) return null;

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onCancel();
    }
  };

  const handleGenderOptionClick = (nextValue: VoiceGender) => {
    if (isSubmitting) return;
    onGenderChange(nextValue);
  };

  const handleLanguageOptionClick = (nextValue: CallLanguage) => {
    if (isSubmitting || !voiceGender) return;
    onLanguageChange(nextValue);
  };

  const isLanguageLocked = !voiceGender || isSubmitting;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
      onMouseDown={handleOverlayMouseDown}
      role="presentation"
    >
      <div
        aria-describedby="voice-selection-description"
        aria-labelledby="voice-selection-title"
        className="w-full max-w-2xl max-h-[calc(100vh-3rem)] overflow-y-auto rounded-[28px] border border-white/12 bg-[#07120f] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.48)]"
        aria-modal="true"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">Voice selection</p>
            <h2 id="voice-selection-title" className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
              Pick the voice and language for this call
            </h2>
            <p id="voice-selection-description" className="mt-2 max-w-lg text-sm leading-relaxed text-white/62">
              Choose a voice first, then pick Urdu or English. Both selections are sent to the backend and locked into the call prompt.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Close voice selection"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <section>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">Voice</p>
              <span className="text-xs text-white/42">Choose male or female</span>
            </div>

            <RadioGroup
              className="mt-3 gap-3"
              onValueChange={(nextValue) => onGenderChange(nextValue as VoiceGender)}
              value={voiceGender}
            >
              {VOICE_OPTIONS.map((option) => {
                const isSelected = voiceGender === option.value;
                const OptionIcon = option.icon;

                return (
                  <div
                    key={option.value}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                      isSelected
                        ? 'border-teal-300/40 bg-teal-400/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]',
                      isSubmitting && 'pointer-events-none opacity-70',
                    )}
                    onClick={() => handleGenderOptionClick(option.value)}
                    role="presentation"
                  >
                    <RadioGroupItem className="mt-0.5 border-white/35 data-[state=checked]:border-teal-300" value={option.value} />
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] text-white/80">
                      <OptionIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{option.label}</p>
                        <span className="text-xs font-medium text-white/45">{option.pronouns}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-white/62">{option.description}</p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>
          </section>

          <section>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">Language</p>
              <span className="text-xs text-white/42">
                {voiceGender ? 'Choose Urdu or English' : 'Select a voice first'}
              </span>
            </div>

            <RadioGroup
              className={cn('mt-3 gap-3', isLanguageLocked && 'opacity-50')}
              onValueChange={(nextValue) => handleLanguageOptionClick(nextValue as CallLanguage)}
              value={language}
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = language === option.value;
                const OptionIcon = option.icon;

                return (
                  <div
                    key={option.value}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                      isSelected
                        ? 'border-teal-300/40 bg-teal-400/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]',
                      isLanguageLocked && 'cursor-not-allowed opacity-80',
                    )}
                    onClick={() => handleLanguageOptionClick(option.value)}
                    role="presentation"
                  >
                    <RadioGroupItem
                      className="mt-0.5 border-white/35 data-[state=checked]:border-teal-300"
                      disabled={isLanguageLocked}
                      value={option.value}
                    />
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] text-white/80">
                      <OptionIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{option.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-white/62">{option.description}</p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>
          </section>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-teal-400 px-4 py-2 text-sm font-semibold text-[#07120f] transition-colors hover:bg-teal-300 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
            onClick={onConfirm}
            disabled={!voiceGender || !language || isSubmitting}
          >
            {isSubmitting ? 'Starting call...' : 'Start call'}
          </button>
        </div>
      </div>
    </div>
  );
}
