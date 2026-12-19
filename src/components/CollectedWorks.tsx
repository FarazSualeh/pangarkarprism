import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import Image from 'next/image';
import { Product } from '../types';
import { buildSimilarDesignWhatsAppUrl } from '../whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface CollectedWorksProps {
  products: Product[];
  likedIds: string[];
  onToggleLiked: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateToCatalogue: () => void;
}

export const CollectedWorks: React.FC<CollectedWorksProps> = ({
  products,
  likedIds,
  onToggleLiked,
  onSelectProduct,
  onNavigateToCatalogue,
}) => {
  return (
    <section className="py-16 sm:py-24 bg-ivory-100 border-y border-sand/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold mb-2">
            A Glimpse Into Our Craft
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900 tracking-tight">
            Collected Works
          </h2>
          <div className="prism-divider w-40 mx-auto my-4">
            <span className="text-gold-500 text-xs">▲</span>
          </div>
          <p className="text-sm sm:text-base text-forest-600 font-light leading-relaxed">
            A selection of Pangarkar Prism creations that have found their homes.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
          {products.map((product, index) => (
            <figure
              key={product.id}
              className="boutique-card relative rounded-xl overflow-hidden bg-white"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="relative block w-full aspect-[4/5] overflow-hidden bg-ivory-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-500"
              >
                <Image
                  src={product.images[0]}
                  alt={product.imageAlts?.[0] || `Pangarkar Prism completed work ${index + 1}`}
                  fill
                  sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
                  className="object-cover object-top transition-transform duration-700 hover:scale-105"
                />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleLiked(product.id);
                }}
                className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full border shadow-sm flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                  likedIds.includes(product.id)
                    ? 'bg-forest-900 border-gold-400 text-gold-300'
                    : 'bg-white/95 border-sand text-forest-700 hover:text-gold-600'
                }`}
                aria-label={likedIds.includes(product.id) ? 'Remove from liked' : 'Add to liked'}
                title={likedIds.includes(product.id) ? 'Remove from liked' : 'Add to liked'}
              >
                <Heart className="w-4 h-4" fill={likedIds.includes(product.id) ? 'currentColor' : 'none'} />
              </button>
              <figcaption className="px-4 py-4 text-center">
                <p className="text-[11px] uppercase tracking-[0.12em] text-forest-500 mb-1">
                  {product.name}
                </p>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-gold-600">
                  Sold Out
                </p>
                <button
                  type="button"
                  onClick={() => window.open(buildSimilarDesignWhatsAppUrl(product, window.location.origin), '_blank', 'noopener,noreferrer')}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-forest-800 hover:text-gold-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Request Similar on WhatsApp
                </button>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={onNavigateToCatalogue}
            className="inline-flex items-center gap-3 rounded border border-gold-500/70 bg-ivory-100 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest-900 shadow-sm transition-all duration-300 hover:bg-forest-900 hover:text-ivory-100"
          >
            <span>Explore Complete Catalogue</span>
            <ArrowRight className="h-4 w-4 text-gold-500" />
          </button>
        </div>
      </div>
    </section>
  );
};
