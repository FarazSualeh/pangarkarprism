import type { Metadata } from 'next';
import { App } from '../src/App';

export const metadata: Metadata = {
  title: 'Handcrafted Fashion, Bespoke Designs & Collected Works',
  description:
    'Explore Pangarkar Prism handcrafted fashion, personalized bespoke creations, and sold-out collected works showcasing traditional craftsmanship.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Pangarkar Prism | Handcrafted Fashion & Bespoke Creations',
    description: 'Discover artisan fashion, bespoke designs, and Pangarkar Prism collected works.',
    url: '/',
    type: 'website',
  },
};

export default function HomePage() {
  return <App initialTab="home" />;
}
