import type { Metadata } from 'next';

import { DemoLaneScreen } from '@/features/demo/components/demo-lane-screen';

export const metadata: Metadata = {
  title: 'Banking Demo Scenarios',
  description: 'Select a banking scenario and open the live call screen.',
};

export default function BankingDemoPage() {
  return <DemoLaneScreen industryId="banking" />;
}
