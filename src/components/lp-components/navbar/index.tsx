'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, ArrowRight, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { TellgenceLogo } from '@/components/shared/voxops-logo';
import { navLinks } from '@/utils/static/navbar-links';
import { cn } from '@/utils/helpers/lib';

const CTA_CLASS_NAME =
  'inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white px-5 py-2.5 text-sm font-semibold text-[#07120f] transition-colors hover:bg-[#fff4ef]';
const DEMO_BADGE_CLASS_NAME =
  'inline-flex items-center rounded-full border border-[#FC3726]/25 bg-[#FC3726]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb8ab]';

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 92;
  window.scrollTo({ top, behavior: 'smooth' });
}

const NavBar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleNav = useCallback(
    (href: string) => {
      setOpen(false);
      if (href.startsWith('#')) {
        if (pathname === '/') {
          scrollToSection(href.slice(1));
          return;
        }
        router.push(`/${href}`);
        return;
      }

      router.push(href);
    },
    [pathname, router],
  );

  const isHome = pathname === '/';
  const isLanePage = pathname.endsWith('-demo') || pathname.includes('/-demo/');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#05100d]/88 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 text-white sm:px-6 md:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <TellgenceLogo className="h-8 w-auto sm:h-9" />
            <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
          </Link>
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white/60 xl:inline-flex">
            Tellgence Demo
          </span>
        </div>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <button
              key={item.href}
              type="button"
              className="rounded-full px-4 py-2 text-sm text-white/72 transition-colors hover:bg-white/7 hover:text-white"
              onClick={() => handleNav(item.href)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href="https://tellgence.ai"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            Tellgence Website
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Link href="/demo" className={CTA_CLASS_NAME}>
            Try Demo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-white transition-colors hover:bg-white/10 md:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#04100d]/97 backdrop-blur-xl md:hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
              <TellgenceLogo className="h-8 w-auto" />
              <span className={DEMO_BADGE_CLASS_NAME}>Demo</span>
            </Link>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-white transition-colors hover:bg-white/10"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-2 px-4 py-5">
            {navLinks.map((item) => (
              <button
                key={item.href}
                type="button"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-base text-white transition-colors hover:bg-white/[0.06]"
                onClick={() => handleNav(item.href)}
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-white/45" />
              </button>
            ))}

            <a
              href="https://tellgence.ai"
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-base text-white transition-colors hover:bg-white/[0.06]"
              onClick={() => setOpen(false)}
            >
              <span>Tellgence Website</span>
              <ExternalLink className="h-4 w-4 text-white/45" />
            </a>
          </nav>

          <div className="border-t border-white/10 p-4">
            <Link href="/demo" className={cn(CTA_CLASS_NAME, 'w-full')}>
              Try Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-[11px] uppercase tracking-[0.22em] text-white/38">
              {isHome ? 'Tellgence Demo' : isLanePage ? 'Tellgence Demo lane' : 'Tellgence public demo'}
            </p>
          </div>
        </div>
      )}
    </header>
  );
};

export default NavBar;
