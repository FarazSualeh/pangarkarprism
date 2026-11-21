import type { Metadata } from 'next';
import { App } from '../../src/App';

export const metadata: Metadata = {
  title: 'Collected Fashion & Ready-Made Creations',
  description:
    'Explore Pangarkar Prism collected fashion and ready-made artisan creations, including sold-out works available for bespoke inspiration.',
  alternates: { canonical: '/catalogue' },
  openGraph: {
    title: 'Pangarkar Prism Collected Fashion',
    description: 'Browse handcrafted collected works and artisan creations.',
    url: '/catalogue',
    type: 'website',
  },
};

export default function CataloguePage() {
  return <App initialTab="catalogue" />;
}
