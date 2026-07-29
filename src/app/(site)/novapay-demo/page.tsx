import type { Metadata } from 'next';

import { DemoLaneScreen } from '@/features/demo/components/demo-lane-screen';

export const metadata: Metadata = {
  title: 'NovaPay Demo Scenarios',
  description: 'Select a NovaPay scenario and open the live call screen.',
};

export default function NovaPayDemoPage() {
  return <DemoLaneScreen industryId="novapay" />;
}
