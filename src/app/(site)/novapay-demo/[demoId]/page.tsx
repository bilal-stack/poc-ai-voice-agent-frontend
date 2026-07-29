import type { Metadata } from 'next';

import { DemoCallScreen } from '@/features/demo/components/demo-call-screen';

export const metadata: Metadata = {
  title: 'NovaPay Live Demo',
  description: 'Live NovaPay scenario with transcript and AI analysis.',
};

type PageProps = {
  params: Promise<{ demoId: string }>;
};

export default async function NovaPayDemoCallPage({ params }: PageProps) {
  const { demoId } = await params;
  return <DemoCallScreen industryId="novapay" demoId={demoId} />;
}
