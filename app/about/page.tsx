import type { Metadata } from 'next';
import { App } from '../../src/App';

export const metadata: Metadata = {
  title: 'Our Heritage, Craft & Philosophy',
  description:
    'Learn about Pangarkar Prism, where traditional Indian artisan craft meets contemporary fashion and personalized design.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'The Pangarkar Prism Craft Philosophy',
    description: 'Traditional craftsmanship, contemporary silhouettes, and bespoke personalization.',
    url: '/about',
    type: 'website',
  },
};

export default function AboutPage() {
  return <App initialTab="about" />;
}
