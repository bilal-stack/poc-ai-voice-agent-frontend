'use client';

import Link from 'next/link';

import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CircuitBoard,
  ExternalLink,
  MessageSquareText,
  Mic,
  PanelsTopLeft,
  PhoneCall,
  Rocket,
  ShieldCheck,
  SquareMousePointer,
  Sparkles,
  Workflow,
} from 'lucide-react';

import NavBar from '@/components/lp-components/navbar';
import { TellgenceLogo } from '@/components/shared/voxops-logo';
import { useDemoOptions } from '@/hooks/use-demo-options';

const TELLGENCE_WEBSITE_URL = 'https://tellgence.ai';
const DEMO_BADGE_CLASS_NAME =
  'inline-flex items-center rounded-full border border-[#FC3726]/25 bg-[#FC3726]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb8ab]';

const HOW_IT_WORKS = [
  {
    icon: SquareMousePointer,
    title: 'Choose a lane',
    description: 'Pick Banking, Healthcare, NovaPay, or Pressure Washing from the demo hub to narrow the experience to one operational context.',
  },
  {
    icon: Workflow,
    title: 'Pick a scenario',
    description: 'Open a scenario page to see the lane-specific situation, greeting script, and call intent before the session starts.',
  },
  {
    icon: PhoneCall,
    title: 'Start the live call',
    description: 'Launch the call screen, let the agent greet first, and watch the realtime transcript appear on the left.',
  },
  {
    icon: BrainCircuit,
    title: 'Read the analysis',
    description: 'When the call ends, the transcript is sent for analysis and the summary, outcome, and diagnostic report appear on the right.',
  },
] as const;

const FEATURES = [
  {
    icon: Mic,
    title: 'Realtime call session',
    description: 'The demo opens a live WebRTC call with the agent speaking first and the visitor joining after the opening greeting.',
  },
  {
    icon: MessageSquareText,
    title: 'Live transcript',
    description: 'Transcript rows stay visible during the call and preserve the conversation for the final analysis handoff.',
  },
  {
    icon: BrainCircuit,
    title: 'AI diagnostic panel',
    description: 'The post-call report shows call summary, outcome, sentiment, and the step-by-step diagnostic progression.',
  },
  {
    icon: BadgeCheck,
    title: 'Scenario guardrails',
    description: 'Each lane is tied to a specific operating context, opening line, and vocabulary set that matches the demo story.',
  },
  {
    icon: ShieldCheck,
    title: 'Selected opening line',
    description: "The agent's first line is fixed per scenario so the demo feels controlled and recognizable from the start.",
  },
  {
    icon: CircuitBoard,
    title: 'Lane-specific routing',
    description: 'Banking, Healthcare, NovaPay, and Pressure Washing stay separated so users can move directly into the workflow they care about.',
  },
] as const;

function ScrollButton({ target, children }: { target: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
      onClick={() => {
        const el = document.getElementById(target);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, behavior: 'smooth' });
      }}
    >
      {children}
    </button>
  );
}

function HeroPreviewCard() {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">Session snapshot</p>
          <p className="mt-1 text-sm font-medium text-white/80">Tellgence demo flow</p>
        </div>
        <span className="rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1 text-xs font-medium text-teal-50">
          Live
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="fade-up rounded-2xl border border-white/8 bg-black/20 p-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/16 hover:bg-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]" style={{ animationDelay: '0ms' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/38">1. Lane</p>
          <p className="mt-2 text-sm font-semibold leading-tight text-white">Banking, Healthcare, NovaPay, Pressure Washing</p>
          <p className="mt-1 text-sm leading-relaxed text-white/62">Four focused routes instead of one crowded demo page.</p>
        </div>
        <div className="fade-up rounded-2xl border border-white/8 bg-black/20 p-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/16 hover:bg-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]" style={{ animationDelay: '80ms' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/38">2. Call</p>
          <p className="mt-2 text-base font-semibold text-white">Greeting, transcript, controls</p>
          <p className="mt-1 text-sm leading-relaxed text-white/62">The agent speaks first, the call stays live, and the transcript stays readable.</p>
        </div>
        <div className="fade-up rounded-2xl border border-white/8 bg-black/20 p-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/16 hover:bg-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]" style={{ animationDelay: '160ms' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/38">3. Analysis</p>
          <p className="mt-2 text-base font-semibold text-white">Summary + diagnostic report</p>
          <p className="mt-1 text-sm leading-relaxed text-white/62">After call end, the transcript is analyzed and the report renders on the right.</p>
        </div>
        <div className="fade-up rounded-2xl border border-white/8 bg-black/20 p-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/16 hover:bg-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]" style={{ animationDelay: '240ms' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/38">4. Dashboard</p>
          <p className="mt-2 text-base font-semibold text-white">Tellgence operations layer</p>
          <p className="mt-1 text-sm leading-relaxed text-white/62">Live calls, call logs, appointments, knowledge base, and AI diagnostics.</p>
        </div>
      </div>
    </div>
  );
}



export function TellgenceHomeScreen() {
  const { data } = useDemoOptions();
  const options = data?.data ?? [];
  const scenarioCount = options.length;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#04100d] text-white">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up {
          opacity: 0;
          animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) forwards;
        }
      `}</style>
      <NavBar />

      <main className="relative">
        <section className="relative overflow-hidden border-b border-white/8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage: [
                'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
                'linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: '42px 42px',
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[linear-gradient(180deg,rgba(252,55,38,0.17)_0%,rgba(4,16,13,0)_72%)]" />

          <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 pb-16 pt-14 sm:px-6 md:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:px-10 lg:pb-20 lg:pt-20">
            <div className="flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white/72 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-[#FC3726]" />
                <span>Tellgence</span>
                <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <TellgenceLogo className="h-12 w-auto sm:h-14" />
              </div>

              <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[0.98] tracking-[-0.05em] text-white sm:text-5xl lg:text-6xl">
                Live voice demos for banking, healthcare, NovaPay, and pressure washing.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/72 sm:text-lg">
                Tellgence is the public demo front door. Pick a lane, open a scenario, start the call, and watch the transcript and AI analysis unfold in real time.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#06100d] transition-colors hover:bg-[#fff4ef]"
                >
                  Try Demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <ScrollButton target="how-this-demo-works">How this demo works</ScrollButton>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="fade-up rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_10px_32px_rgba(0,0,0,0.35)]" style={{ animationDelay: '0ms' }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/42">Lanes</p>
                  <p className="mt-2 text-2xl font-semibold text-white">4</p>
                  <p className="mt-1 text-sm text-white/60">Banking, Healthcare, NovaPay, Pressure Washing</p>
                </div>
                <div className="fade-up rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_10px_32px_rgba(0,0,0,0.35)]" style={{ animationDelay: '80ms' }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/42">Scenarios</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{scenarioCount || '-'}</p>
                  <p className="mt-1 text-sm text-white/60">Live options loaded from the demo API</p>
                </div>
                <div className="fade-up rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_10px_32px_rgba(0,0,0,0.35)]" style={{ animationDelay: '160ms' }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/42">Analysis</p>
                  <p className="mt-2 text-2xl font-semibold text-white">After call end</p>
                  <p className="mt-1 text-sm text-white/60">Summary, outcome, sentiment, diagnostic report</p>
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <HeroPreviewCard />
            </div>
          </div>
        </section>

        <section id="how-this-demo-works" className="scroll-mt-28 border-b border-white/8 px-4 py-14 sm:px-6 md:px-8 lg:px-10">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/42">How this demo works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">A simple flow with a clear start, live call, and clean finish.</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/68">
                The homepage explains the current public demo so someone can understand the product before they ever open a scenario.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {HOW_IT_WORKS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="fade-up rounded-[28px] border border-white/10 bg-white/[0.04] p-5 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]" style={{ animationDelay: `${index * 90}ms` }}>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-white/90">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-white/38">Step {index + 1}</p>
                    <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/68">{step.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-28 border-b border-white/8 px-4 py-14 sm:px-6 md:px-8 lg:px-10">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/42">Features</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">The demo already shows the full voice workflow, not just a pretty shell.</h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="fade-up rounded-[28px] border border-white/10 bg-white/[0.04] p-5 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]" style={{ animationDelay: `${index * 80}ms` }}>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-black/18 text-[#FC3726]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/68">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="other-products" className="scroll-mt-28 px-4 py-14 sm:px-6 md:px-8 lg:px-10">
          <div className="mx-auto grid w-full max-w-7xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="fade-up rounded-[28px] border border-white/10 bg-white/[0.04] p-6 sm:p-7 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]" style={{ animationDelay: '0ms' }}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/42">Other products</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Tellgence is the broader operations dashboard.</h2>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/70">
                The Tellgence demo hub is the front door. Tellgence covers the operating layer behind it: live calls, call logs, appointments, knowledge base, and AI diagnostics for the team that runs the business.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {['Live calls', 'Call logs', 'Appointments', 'Knowledge base', 'AI diagnostics'].map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-sm text-white/70">
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={TELLGENCE_WEBSITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#06100d] transition-colors hover:bg-[#fff4ef]"
                >
                  Tellgence Website
                  <ExternalLink className="h-4 w-4" />
                </a>
                <p className="text-sm text-white/50">Website reference opens in a new tab.</p>
              </div>
            </div>

            <div className="fade-up rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.03)_100%)] p-6 sm:p-7 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-white/20 hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]" style={{ animationDelay: '120ms' }}>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/20">
                  <PanelsTopLeft className="h-6 w-6 text-white/90" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/42">What it includes</p>
                  <p className="mt-1 text-lg font-semibold text-white">Operational surface, not just a call widget.</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  'Live call monitor for the active session team',
                  'Call logs for audit and follow-up',
                  'Appointments for booking outcomes',
                  'Knowledge base for business context',
                  'AI diagnostics for summaries and sentiment',
                ].map((item, index) => (
                  <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/8 bg-black/18 px-4 py-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xs font-semibold text-white/70">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-white/72">{item}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <Rocket className="h-5 w-5 text-[#FC3726]" />
                <p className="text-sm leading-relaxed text-white/72">
                  The point of the public site is to get people into the demo quickly, then show how the wider product turns that call into operational work.
                </p>
              </div>
            </div>
          </div>
        </section>



      </main>
    </div>
  );
}
