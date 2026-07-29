import type { Metadata } from 'next';

import { DemoLaneScreen } from '@/features/demo/components/demo-lane-screen';

export const metadata: Metadata = {
  title: 'Healthcare Demo Scenarios',
  description: 'Select a healthcare scenario and open the live call screen.',
};

export default function HealthcareDemoPage() {
  return <DemoLaneScreen industryId="healthcare" />;
}
