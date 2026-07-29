'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, BadgeCheck, Sparkles } from 'lucide-react';

import NavBar from '@/components/lp-components/navbar';
import { useDemoOptions } from '@/hooks/use-demo-options';
import { cn } from '@/utils/helpers/lib';
import {
  DEMO_INDUSTRY_ORDER,
  DEMO_INDUSTRY_META,
  FALLBACK_DEMO_INDUSTRY_META,
  getDemoLaneRoute,
  sortDemoIndustryIds,
} from '@/features/demo/demo-config';
import type { DemoIndustryId } from '@/utils/interfaces/api/demo';

const DEMO_BADGE_CLASS_NAME =
  'inline-flex items-center rounded-full border border-[#FC3726]/25 bg-[#FC3726]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb8ab]';

interface LaneCardProps {
  industryId: DemoIndustryId;
  count: number;
}

function LaneCard({ industryId, count }: LaneCardProps) {
  const meta = DEMO_INDUSTRY_META[industryId] ?? FALLBACK_DEMO_INDUSTRY_META;
  const Icon = meta.icon;

  return (
    <Link
      href={getDemoLaneRoute(industryId)}
      className="group flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition-all duration-200 hover:border-white/18 hover:bg-white/[0.06]"
    >
      <div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10', 'bg-white/6 text-white/80')}>
          <Icon className="h-6 w-6" />
        </div>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/45">Demo lane</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">{meta.label}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/72">{meta.description}</p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/7 px-3 py-1 text-xs font-medium text-white/72">
          <BadgeCheck className="h-3.5 w-3.5 text-teal-300" />
          {count} scenario{count === 1 ? '' : 's'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-white/75 transition-colors group-hover:text-white">
          Open lane
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

function LaneSkeleton() {
  return <div className="h-44 rounded-3xl border border-white/10 bg-white/[0.04] p-5" />;
}

export function DemoScreen() {
  const { data, isLoading, isError, refetch } = useDemoOptions();

  const laneCounts = useMemo(() => {
    const options = data?.data ?? [];
    const counts = new Map<DemoIndustryId, number>();
    for (const industryId of DEMO_INDUSTRY_ORDER) {
      counts.set(industryId, options.filter((option) => option.industryId === industryId).length);
    }
    return counts;
  }, [data?.data]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07120f] text-white">
      <NavBar />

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

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-16 pt-28 sm:px-6 md:px-8 lg:px-10">
        <section className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/75 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            <span>Tellgence</span>
            <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
          </div>
          <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
            Pick a lane and open a focused Tellgence demo flow.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-white/74 sm:text-lg">
            Each lane leads to its own scenario list, then into a live call screen with transcript on the left and AI analysis on the right.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {isLoading ? (
            <>
              <LaneSkeleton />
              <LaneSkeleton />
              <LaneSkeleton />
            </>
          ) : isError ? (
            <div className="rounded-3xl border border-red-400/30 bg-red-500/10 p-5 md:col-span-2 xl:col-span-4">
              <p className="text-sm text-red-100">Could not load demo lanes.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-300/30 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                Retry
              </button>
            </div>
          ) : (
            sortDemoIndustryIds(DEMO_INDUSTRY_ORDER).map((industryId) => (
              <LaneCard key={industryId} industryId={industryId} count={laneCounts.get(industryId) ?? 0} />
            ))
          )}
        </section>
      </main>
    </div>
  );
}
