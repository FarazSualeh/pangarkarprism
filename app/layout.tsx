import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from "@vercel/speed-insights/next"
import '../src/index.css';
import { siteConfig } from '../src/data/siteConfig';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://pangarkarprism.vercel.app'
    : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pangarkar Prism Boutique | Tradition • Craft • Contemporary',
    template: '%s | Pangarkar Prism Boutique',
  },
  description:
    'Discover Pangarkar Prism Boutique collections and personalized creations shaped by traditional craftsmanship and contemporary style.',
  keywords: [
    'Pangarkar Prism',
    'fashion boutique',
    'bespoke fashion',
    'custom clothing',
    'Indian craftsmanship',
    'fashion design collaboration',
  ],
  openGraph: {
    title: 'Pangarkar Prism Boutique | Tradition • Craft • Contemporary',
    description:
      'Discover handcrafted collections, bespoke customization, and creative collaboration with Pangarkar Prism Boutique.',
    type: 'website',
    images: [{ url: siteConfig.brand.logoUrl, alt: siteConfig.brand.name }],
  },
  twitter: {
    card: 'summary',
    title: 'Pangarkar Prism Boutique',
    description:
      'Handcrafted collections, bespoke customization, and contemporary fashion shaped by tradition.',
    images: [siteConfig.brand.logoUrl],
  },
  icons: { icon: '/assets/logo.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#243323',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: siteConfig.brand.name,
        description: siteConfig.brand.positioning,
        logo: siteConfig.brand.logoUrl,
        sameAs: Object.values(siteConfig.social),
      },
      {
        '@type': 'WebSite',
        name: siteConfig.brand.name,
        description: siteConfig.brand.positioning,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: '/catalogue?search={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebPage',
        name: siteConfig.brand.name,
        description: siteConfig.brand.positioning,
        inLanguage: 'en',
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Does Pangarkar Prism create bespoke fashion pieces?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Pangarkar Prism offers bespoke fashion through its customization studio, including personalized color, fabric, silhouette, size, and monogram choices.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I purchase sold-out collected works?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sold-out pieces are portfolio examples and cannot be purchased directly. Customers can enquire for a similar bespoke piece through the customization studio.',
            },
          },
          {
            '@type': 'Question',
            name: 'How can I enquire about a Pangarkar Prism creation?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Use the customization studio or the contact page to submit a detailed enquiry. Customers can also continue through the configured WhatsApp concierge.',
            },
          },
        ],
      },
    ],
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <Analytics />
        <SpeedInsights/>
      </body>
    </html>
  );
}
