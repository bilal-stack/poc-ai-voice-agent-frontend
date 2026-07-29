import {
  type LucideIcon,
  Droplets,
  CircleDollarSign,
  Landmark,
  HeartPulse,
  WalletCards,
  FileText,
  ShieldAlert,
  FileSearch,
  ShieldCheck,
  CalendarClock,
  ReceiptText,
  Smartphone,
  Send,
  CreditCard,
  MessageSquareWarning,
  BadgeCheck,
  ChevronRight,
} from 'lucide-react';

import type { DemoIndustryId, DemoOption } from '@/utils/interfaces/api/demo';

export interface DemoIndustryMeta {
  label: string;
  description: string;
  icon: LucideIcon;
  selectedBorderClass: string;
  selectedSurfaceClass: string;
  iconWrapClass: string;
  badgeClass: string;
}

export const DEMO_INDUSTRY_ORDER: DemoIndustryId[] = ['banking', 'healthcare', 'novapay', 'pressure-washing'];

export const DEMO_LANE_ROUTE_BY_INDUSTRY: Record<DemoIndustryId, string> = {
  banking: '/banking-demo',
  healthcare: '/healthcare-demo',
  novapay: '/novapay-demo',
  'pressure-washing': '/pressure-washing-demo',
};

export const DEMO_INDUSTRY_META: Record<DemoIndustryId, DemoIndustryMeta> = {
  banking: {
    label: 'Banking',
    description: 'Card servicing, disputes, account security, payment support, and loan scheduling.',
    icon: Landmark,
    selectedBorderClass: 'border-teal-400/35',
    selectedSurfaceClass: 'bg-[linear-gradient(180deg,rgba(45,212,191,0.14)_0%,rgba(255,255,255,0.03)_100%)]',
    iconWrapClass: 'bg-teal-400/12 text-teal-100',
    badgeClass: 'bg-teal-400/15 text-teal-50',
  },
  healthcare: {
    label: 'Healthcare',
    description: 'Eligibility checks, appointment scheduling, claim questions, and billing support.',
    icon: HeartPulse,
    selectedBorderClass: 'border-sky-400/35',
    selectedSurfaceClass: 'bg-[linear-gradient(180deg,rgba(96,165,250,0.14)_0%,rgba(255,255,255,0.03)_100%)]',
    iconWrapClass: 'bg-sky-400/12 text-sky-100',
    badgeClass: 'bg-sky-400/15 text-sky-50',
  },
  novapay: {
    label: 'NovaPay',
    description: 'App access, balance transfers, payment issues, fraud reports, and complaint support.',
    icon: WalletCards,
    selectedBorderClass: 'border-amber-300/35',
    selectedSurfaceClass: 'bg-[linear-gradient(180deg,rgba(245,158,11,0.14)_0%,rgba(255,255,255,0.03)_100%)]',
    iconWrapClass: 'bg-amber-300/12 text-amber-100',
    badgeClass: 'bg-amber-300/15 text-amber-50',
  },
  'pressure-washing': {
    label: 'Pressure Washing',
    description: 'Quote requests, service booking, service overviews, and surface suitability.',
    icon: Droplets,
    selectedBorderClass: 'border-cyan-400/35',
    selectedSurfaceClass: 'bg-[linear-gradient(180deg,rgba(56,189,248,0.14)_0%,rgba(255,255,255,0.03)_100%)]',
    iconWrapClass: 'bg-cyan-400/12 text-cyan-100',
    badgeClass: 'bg-cyan-400/15 text-cyan-50',
  },
};

export const FALLBACK_DEMO_INDUSTRY_META: DemoIndustryMeta = {
  label: 'Demo lane',
  description: 'A tailored scenario lane with a realistic opening and privacy-first verification.',
  icon: FileText,
  selectedBorderClass: 'border-white/20',
  selectedSurfaceClass: 'bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.03)_100%)]',
  iconWrapClass: 'bg-white/8 text-white/80',
  badgeClass: 'bg-white/10 text-white/80',
};

export const DEMO_SCENARIO_ICON_BY_ID: Record<string, LucideIcon> = {
  'banking-card-block': ShieldAlert,
  'banking-transaction-dispute': FileSearch,
  'banking-account-activity': ShieldCheck,
  'banking-bill-payment': ReceiptText,
  'banking-loan-appointment': CalendarClock,
  'healthcare-insurance-eligibility': FileSearch,
  'healthcare-appointment-scheduling': CalendarClock,
  'healthcare-billing-claim': ReceiptText,
  'novapay-service-restriction': Smartphone,
  'novapay-balance-transfer': Send,
  'novapay-payment-issue': CreditCard,
  'novapay-fraud-report': ShieldAlert,
  'novapay-complaint-intake': MessageSquareWarning,
  'pressure-washing-quote-request': CircleDollarSign,
  'pressure-washing-service-booking': CalendarClock,
  'pressure-washing-service-overview': FileText,
  'pressure-washing-surface-suitability': FileSearch,
};

export function sortDemoIndustryIds(industryIds: DemoIndustryId[]): DemoIndustryId[] {
  return [...industryIds].sort((left, right) => {
    const leftIndex = DEMO_INDUSTRY_ORDER.indexOf(left);
    const rightIndex = DEMO_INDUSTRY_ORDER.indexOf(right);

    if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
    if (leftIndex === -1) return 1;
    if (rightIndex === -1) return -1;
    return leftIndex - rightIndex;
  });
}

export function getDemoIndustryMeta(industryId?: DemoIndustryId | null): DemoIndustryMeta {
  if (!industryId) return FALLBACK_DEMO_INDUSTRY_META;
  return DEMO_INDUSTRY_META[industryId] ?? FALLBACK_DEMO_INDUSTRY_META;
}

export function getDemoLaneRoute(industryId: DemoIndustryId): string {
  return DEMO_LANE_ROUTE_BY_INDUSTRY[industryId];
}

export function groupDemoOptionsByIndustry(options: DemoOption[]): Array<{
  industryId: DemoIndustryId;
  label: string;
  description: string;
  items: DemoOption[];
  meta: DemoIndustryMeta;
}> {
  const industryIds = sortDemoIndustryIds([...new Set(options.map((option) => option.industryId))]);

  return industryIds.map((industryId) => {
    const items = options.filter((option) => option.industryId === industryId);
    const first = items[0];
    const meta = getDemoIndustryMeta(industryId);

    return {
      industryId,
      label: first?.industry ?? meta.label,
      description: meta.description,
      items,
      meta,
    };
  });
}

export const DEMO_STATUS_PILL_ICON = {
  selected: BadgeCheck,
  browse: ChevronRight,
};
