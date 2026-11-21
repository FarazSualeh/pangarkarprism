import type { Metadata } from 'next';
import { App } from '../../src/App';

export const metadata: Metadata = {
  title: 'Liked Collected Works',
  description:
    'View and manage the Pangarkar Prism sold-out collected works saved to your personal inspiration board.',
  alternates: { canonical: '/liked' },
  robots: { index: false, follow: true },
};

export default function LikedPage() {
  return <App initialTab="liked" />;
}
