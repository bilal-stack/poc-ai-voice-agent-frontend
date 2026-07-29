import type { Metadata } from 'next';

import { DemoCallScreen } from '@/features/demo/components/demo-call-screen';

export const metadata: Metadata = {
  title: 'Banking Live Demo',
  description: 'Live banking scenario with transcript and AI analysis.',
};

type PageProps = {
  params: Promise<{ demoId: string }>;
};

export default async function BankingDemoCallPage({ params }: PageProps) {
  const { demoId } = await params;
  return <DemoCallScreen industryId="banking" demoId={demoId} />;
}
