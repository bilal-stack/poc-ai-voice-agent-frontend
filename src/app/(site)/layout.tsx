import type { ReactNode } from 'react';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col overflow-x-hidden bg-[#030705]">
      <main className="flex-1 w-full">{children}</main>
    </div>
  );
}
