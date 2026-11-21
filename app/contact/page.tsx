import type { Metadata } from 'next';
import { App } from '../../src/App';

export const metadata: Metadata = {
  title: 'Enquiries & Bespoke Consultation',
  description:
    'Enquire with Pangarkar Prism Boutique for bespoke consultation, custom fashion, collected work inspiration, and atelier appointments.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Pangarkar Prism Boutique',
    description: 'Request a bespoke fashion consultation or atelier enquiry.',
    url: '/contact',
    type: 'website',
  },
};

export default function ContactPage() {
  return <App initialTab="contact" />;
}
