import type { Metadata } from 'next';

import { DemoCallScreen } from '@/features/demo/components/demo-call-screen';

export const metadata: Metadata = {
  title: 'Pressure Washing Live Demo',
  description: 'Live pressure washing scenario with transcript and AI analysis.',
};

type PageProps = {
  params: Promise<{ demoId: string }>;
};

export default async function PressureWashingDemoCallPage({ params }: PageProps) {
  const { demoId } = await params;
  return <DemoCallScreen industryId="pressure-washing" demoId={demoId} />;
}
