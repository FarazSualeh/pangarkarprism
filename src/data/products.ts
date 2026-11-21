import { Product, ProductCategory } from '../types';

const workImages = [
  '1793027782901.png',
  '1793027791603.png',
  '1793027808157.png',
  '1793027831516.png',
  '1793027837613.png',
  '1793027897164.png',
  '1793433654131.png',
  '1793433703387.png',
  '1793433713187.png',
  '1793515188735.png',
  '1793515194359.png',
  '1793515196046.png',
  '1793515205364.png',
];

export const products: Product[] = workImages.map((image, index) => {
  const number = String(index + 1).padStart(2, '0');
  return {
    id: `sold-out-${number}`,
    name: `Collected Work ${number}`,
    type: 'ready-made',
    category: index % 3 === 0
      ? 'Sarees & Drapes'
      : index % 3 === 1
        ? 'Lehengas & Occasionwear'
        : 'Ensembles & Kurtas',
    price: 0,
    shortDescription: 'A completed Pangarkar Prism creation, now collected.',
    description: 'This piece has been sold and is displayed in the Pangarkar Prism collected works gallery as an example of our craftsmanship. We can create a similar piece through the bespoke studio.',
    images: [`/assets/${image}`],
    sizes: ['Original commissioned size'],
    colors: [{ name: 'Signature palette', hex: '#243323' }],
    leadTime: 'Sold Out',
    craftsmanshipDetails: [
      'Finished Pangarkar Prism creation',
      'Traditional artisan craftsmanship',
      'Available for inspiration and bespoke recreation',
    ],
    fabricCare: ['Care details vary by commissioned piece'],
    isFeatured: index < 6,
    isSoldOut: true,
  };
});

export const productCategories: ProductCategory[] = [
  'Sarees & Drapes',
  'Ensembles & Kurtas',
  'Lehengas & Occasionwear',
  'Shawls & Stoles',
  'Artisan Accessories',
];
