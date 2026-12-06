import { siteConfig } from './data/siteConfig';
import { Product } from './types';

export const buildSimilarDesignWhatsAppUrl = (product: Product, origin: string) => {
  const imageUrl = product.images[0]
    ? new URL(product.images[0], origin).toString()
    : '';
  const message = [
    'Hello Pangarkar Prism Boutique,',
    `I would like to request a similar design to "${product.name}".`,
    imageUrl ? `Product image: ${imageUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${siteConfig.contact.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
};
