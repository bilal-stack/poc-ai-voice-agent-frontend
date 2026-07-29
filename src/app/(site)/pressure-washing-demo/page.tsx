import type { Metadata } from 'next';

import { DemoLaneScreen } from '@/features/demo/components/demo-lane-screen';

export const metadata: Metadata = {
  title: 'Pressure Washing Demo Scenarios',
  description: 'Select a pressure washing scenario and open the live call screen.',
};

export default function PressureWashingDemoPage() {
  return <DemoLaneScreen industryId="pressure-washing" />;
}
