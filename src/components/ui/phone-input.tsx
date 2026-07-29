'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumber,
} from 'libphonenumber-js';
import type { CountryCode } from 'libphonenumber-js';
import * as FlagComponents from 'country-flag-icons/react/3x2';
import { z } from 'zod';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '@/utils/helpers/lib';

// ── Zod schema ────────────────────────────────────────────────────────────────

export const phoneNumberSchema = z
  .string()
  .min(1, 'Phone number is required')
  .refine(
    (val) => {
      try {
        return isValidPhoneNumber(val);
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid phone number' }
  );

// ── Country data (built once at module level) ─────────────────────────────────

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

type CountryOption = {
  code: CountryCode;
  callingCode: string;
  name: string;
};

const ALL_COUNTRIES: CountryOption[] = getCountries()
  .map((code) => ({
    code,
    callingCode: String(getCountryCallingCode(code)),
    name: regionNames.of(code) ?? code,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

// SVG flag component — falls back to the ISO code badge if no SVG exists
function CountryFlag({ code, className }: { code: CountryCode; className?: string }) {
  const Flag = FlagComponents[code as keyof typeof FlagComponents];
  if (!Flag) {
    return (
      <span className={cn('inline-flex items-center justify-center rounded-sm bg-[#EDF0E8] text-[9px] font-semibold text-[#6B7A6D]', className)}>
        {code}
      </span>
    );
  }
  return <Flag className={className} aria-hidden />;
}

// ── Design tokens per context ─────────────────────────────────────────────────

const variantTokens = {
  auth: {
    wrapper: 'border-[#EDF0E8] focus-within:border-[#BFC4B9]',
    divider: 'bg-[#EDF0E8]',
  },
  settings: {
    wrapper: 'border-[#BFC4B9] focus-within:border-[#4E7059]',
    divider: 'bg-[#BFC4B9]',
  },
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function parseE164(e164: string): { country: CountryCode; national: string } {
  if (e164) {
    try {
      const parsed = parsePhoneNumber(e164);
      if (parsed.country) {
        return { country: parsed.country, national: parsed.formatNational() };
      }
    } catch {
      // fall through to default
    }
  }
  return { country: 'US', national: '' };
}

// ── Component ─────────────────────────────────────────────────────────────────

export interface PhoneInputFieldProps {
  value: string;
  onChange: (e164: string) => void;
  error?: string;
  disabled?: boolean;
  variant?: 'auth' | 'settings';
}

export function PhoneInputField({
  value,
  onChange,
  error,
  disabled,
  variant = 'auth',
}: PhoneInputFieldProps) {
  const t = variantTokens[variant];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initial = useMemo(() => parseE164(value), []);

  const [country, setCountry] = useState<CountryCode>(initial.country);
  const [nationalInput, setNationalInput] = useState(initial.national);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  // Fixed-position coordinates for the portal dropdown (opens upward)
  const [dropdownPos, setDropdownPos] = useState({ bottom: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => ALL_COUNTRIES.find((c) => c.code === country) ?? ALL_COUNTRIES.find((c) => c.code === 'US')!,
    [country]
  );

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.callingCode.includes(q)
    );
  }, [search]);

  // Reset when parent clears the value (e.g. form reset)
  useEffect(() => {
    if (!value) {
      setNationalInput('');
      setCountry('US');
    }
  }, [value]);

  // Close on outside pointer — check both trigger and portal dropdown
  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !dropdownRef.current?.contains(target)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [open]);

  // Close on page-level scroll/resize — skip scrolls originating inside the dropdown itself
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (dropdownRef.current?.contains(e.target as Node)) return;
      setOpen(false);
      setSearch('');
    };
    window.addEventListener('scroll', close, { passive: true, capture: true });
    window.addEventListener('resize', close, { passive: true });
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  }, [open]);

  // Auto-focus search when dropdown opens
  useEffect(() => {
    if (open) searchInputRef.current?.focus();
  }, [open]);

  function handleTriggerClick() {
    if (open) {
      setOpen(false);
      setSearch('');
      return;
    }
    // Anchor the dropdown bottom edge just above the trigger
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setDropdownPos({ bottom: window.innerHeight - rect.top + 4, left: rect.left });
    }
    setOpen(true);
  }

  function emitE164(digits: string, countryCode: CountryCode) {
    onChange(`+${getCountryCallingCode(countryCode)}${digits}`);
  }

  function handleNationalChange(raw: string) {
    const digits = raw.replace(/\D/g, '');
    const formatted = digits ? new AsYouType(country).input(digits) : '';
    setNationalInput(formatted);
    emitE164(digits, country);
  }

  function handleCountrySelect(code: CountryCode) {
    setCountry(code);
    setNationalInput('');
    onChange('');
    setOpen(false);
    setSearch('');
    setTimeout(() => phoneInputRef.current?.focus(), 0);
  }

  // Portal dropdown — rendered at document.body to avoid any container overflow issues
  const dropdownPortal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={dropdownRef}
            style={{ position: 'fixed', bottom: dropdownPos.bottom, left: dropdownPos.left, width: 256, zIndex: 9999 }}
            role="dialog"
            aria-label="Select country"
            className="overflow-hidden rounded-lg border border-[#EDF0E8] bg-white shadow-lg shadow-black/10"
          >
            {/* Search bar */}
            <div className="flex items-center gap-2 border-b border-[#EDF0E8] px-3 py-2">
              <Search aria-hidden className="h-3.5 w-3.5 shrink-0 text-[#9EA89F]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country…"
                className="min-w-0 flex-1 bg-transparent text-xs text-[#0B1610] outline-none placeholder:text-[#9EA89F]"
              />
            </div>

            {/* Country list */}
            <ul role="listbox" className="max-h-52 overflow-y-auto py-1">
              {filteredCountries.length === 0 ? (
                <li className="px-3 py-3 text-center text-xs text-[#9EA89F]">No countries found</li>
              ) : (
                filteredCountries.map((c) => (
                  <li key={c.code} role="option" aria-selected={c.code === country}>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault(); // keep phone input focused
                        handleCountrySelect(c.code);
                      }}
                      className={cn(
                        'flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs transition-colors hover:bg-[#F0F2EE]',
                        c.code === country && 'bg-[#F0F2EE] font-medium'
                      )}
                    >
                      <CountryFlag code={c.code} className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover" />
                      <span className="flex-1 truncate text-[#0B1610]">{c.name}</span>
                      <span className="shrink-0 tabular-nums text-[#6B7A6D]">+{c.callingCode}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="space-y-1">
      {/* ── Combined pill ────────────────────────────────────────────────── */}
      <div
        className={cn(
          'flex h-10 w-full items-center rounded-lg border bg-[#FAFBF8] text-sm transition-colors',
          t.wrapper,
          error && '!border-red-400 focus-within:!border-red-400',
          disabled && 'cursor-not-allowed opacity-60'
        )}
      >
        {/* ── Country trigger ────────────────────────────────────────── */}
        <button
          ref={triggerRef}
          type="button"
          onClick={handleTriggerClick}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Country calling code: ${selected.name} +${selected.callingCode}`}
          className={cn(
            'flex h-10 shrink-0 items-center gap-1 rounded-l-lg px-2.5 transition-colors',
            'hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#BFC4B9]',
            disabled && 'pointer-events-none'
          )}
        >
          <CountryFlag code={selected.code} className="h-3.5 w-5 rounded-[2px] object-cover" />
          <span className="text-xs font-medium text-[#6B7A6D]">+{selected.callingCode}</span>
          <ChevronDown
            aria-hidden
            strokeWidth={2.5}
            className={cn(
              'h-3.5 w-3.5 text-[#9EA89F] transition-transform duration-150',
              open && 'rotate-180'
            )}
          />
        </button>

        {/* ── Divider ──────────────────────────────────────────────── */}
        <div className={cn('h-5 w-px shrink-0', t.divider)} aria-hidden />

        {/* ── National number input ─────────────────────────────── */}
        <input
          ref={phoneInputRef}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="Phone number"
          value={nationalInput}
          onChange={(e) => handleNationalChange(e.target.value)}
          disabled={disabled}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#0B1610] placeholder:text-[#9EA89F] outline-none disabled:pointer-events-none"
        />
      </div>

      {/* ── Inline error ──────────────────────────────────────────────── */}
      {error && <p className="text-xs text-red-500">{error}</p>}

      {/* ── Country picker portal (renders at document.body) ──────────── */}
      {dropdownPortal}
    </div>
  );
}
