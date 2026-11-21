import type { Metadata } from 'next';
import { App } from '../../src/App';

export const metadata: Metadata = {
  title: 'Bespoke Customization Studio',
  description:
    'Create a personalized Pangarkar Prism garment in our bespoke studio with custom fabrics, colors, silhouettes, measurements, and monograms.',
  alternates: { canonical: '/customization' },
  openGraph: {
    title: 'Pangarkar Prism Bespoke Customization Studio',
    description: 'Commission a personalized handcrafted garment from the atelier.',
    url: '/customization',
    type: 'website',
  },
};

export default function CustomizationPage() {
  return <App initialTab="custom-studio" />;
}
