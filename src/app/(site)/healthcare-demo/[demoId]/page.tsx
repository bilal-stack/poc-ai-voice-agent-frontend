import type { Metadata } from 'next';

import { DemoCallScreen } from '@/features/demo/components/demo-call-screen';

export const metadata: Metadata = {
  title: 'Healthcare Live Demo',
  description: 'Live healthcare scenario with transcript and AI analysis.',
};

type PageProps = {
  params: Promise<{ demoId: string }>;
};

export default async function HealthcareDemoCallPage({ params }: PageProps) {
  const { demoId } = await params;
  return <DemoCallScreen industryId="healthcare" demoId={demoId} />;
}
