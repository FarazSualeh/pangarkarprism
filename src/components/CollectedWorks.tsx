import React from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { Product } from '../types';

interface CollectedWorksProps {
  products: Product[];
  likedIds: string[];
  onToggleLiked: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateToStudio: () => void;
}

export const CollectedWorks: React.FC<CollectedWorksProps> = ({
  products,
  likedIds,
  onToggleLiked,
  onSelectProduct,
  onNavigateToStudio,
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
                className="relative block w-full aspect-[4/5] overflow-hidden bg-ivory-200"
              >
                <img
                  src={product.images[0]}
                  alt={product.imageAlts?.[0] || `Pangarkar Prism completed work ${index + 1}`}
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleLiked(product.id);
                }}
                className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full border shadow-sm flex items-center justify-center transition-colors ${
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
                <p className="text-[11px] uppercase tracking-[0.2em] text-forest-500 mb-1">
                  Signature Work {String(index + 1).padStart(2, '0')}
                </p>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-gold-600">
                  Sold Out
                </p>
                <button
                  type="button"
                  onClick={onNavigateToStudio}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-forest-800 hover:text-gold-600"
                >
                  <Sparkles className="w-3 h-3" />
                  Enquire for Similar
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
