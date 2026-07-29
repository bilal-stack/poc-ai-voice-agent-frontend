'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Clock3, FileText, Play, Sparkles } from 'lucide-react';

import NavBar from '@/components/lp-components/navbar';
import { useDemoOptions } from '@/hooks/use-demo-options';
import { cn } from '@/utils/helpers/lib';
import {
  DEMO_INDUSTRY_META,
  DEMO_SCENARIO_ICON_BY_ID,
  getDemoIndustryMeta,
} from '@/features/demo/demo-config';
import type { DemoIndustryId, DemoOption } from '@/utils/interfaces/api/demo';

const DEMO_BADGE_CLASS_NAME =
  'inline-flex items-center rounded-full border border-[#FC3726]/25 bg-[#FC3726]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb8ab]';

function ScenarioCard({ option, industryId }: { option: DemoOption; industryId: DemoIndustryId }) {
  const meta = getDemoIndustryMeta(industryId);
  const Icon = DEMO_SCENARIO_ICON_BY_ID[option.id] ?? FileText;

  return (
    <Link
      href={`/${industryId}-demo/${option.id}`}
      className={cn(
        'group flex h-full flex-col rounded-3xl border p-4 text-left transition-all duration-200',
        'border-white/10 bg-white/[0.04] hover:border-white/18 hover:bg-white/[0.06]',
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10', meta.iconWrapClass)}>
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em]', meta.badgeClass)}>
              {option.industry}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-semibold text-white">{option.label}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/70">{option.description}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/7 px-2.5 py-1 text-xs text-white/70">
              <Clock3 className="h-3.5 w-3.5" />
              {option.maxDurationSeconds}s call
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/7 px-2.5 py-1 text-xs text-white/70">
              <Play className="h-3.5 w-3.5" />
              Tailored greeting
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-white/80">
            <span>Open the live call screen</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}

function ScenarioSkeleton() {
  return <div className="h-36 rounded-3xl border border-white/10 bg-white/[0.04] p-4" />;
}

export function DemoLaneScreen({ industryId }: { industryId: DemoIndustryId }) {
  const { data, isLoading, isError, refetch } = useDemoOptions();
  const laneMeta = DEMO_INDUSTRY_META[industryId];
  const options = (data?.data ?? []).filter((option) => option.industryId === industryId);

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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/demo" className="inline-flex items-center gap-2 text-sm text-white/68 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to demo lanes
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/72">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            <span>Tellgence</span>
            <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
          </span>
        </div>

        <section className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
            {laneMeta.label} demo scenarios
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-white/74 sm:text-lg">
            {laneMeta.description} Choose a scenario to open the Tellgence live call screen.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {isLoading ? (
            <>
              <ScenarioSkeleton />
              <ScenarioSkeleton />
              <ScenarioSkeleton />
              <ScenarioSkeleton />
            </>
          ) : isError ? (
            <div className="rounded-3xl border border-red-400/30 bg-red-500/10 p-5 md:col-span-2">
              <p className="text-sm text-red-100">Could not load scenario options.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-300/30 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                Retry
              </button>
            </div>
          ) : options.length ? (
            options.map((option) => (
              <ScenarioCard key={option.id} option={option} industryId={industryId} />
            ))
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-sm text-white/70 md:col-span-2">
              No scenarios were returned for this lane.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
