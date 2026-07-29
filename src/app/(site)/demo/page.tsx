import type { Metadata } from 'next';

import { DemoScreen } from '@/features/demo/components/demo-screen';

export const metadata: Metadata = {
  title: 'Demo Lanes',
  description: 'Choose Banking, Healthcare, NovaPay, or Pressure Washing to open a focused Tellgence demo flow.',
};

export default function DemoPage() {
  return <DemoScreen />;
}
