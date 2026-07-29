import type { Metadata } from 'next';

import { TellgenceHomeScreen } from '@/features/home/components/voxops-home-screen';

export const metadata: Metadata = {
  description: 'Explore the Tellgence demo hub for Banking, Healthcare, NovaPay, and Pressure Washing.',
};

export default function Home() {
  return <TellgenceHomeScreen />;
}
