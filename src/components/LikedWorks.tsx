import React from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { Product } from '../types';

interface LikedWorksProps {
  products: Product[];
  onToggleLiked: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateToStudio: () => void;
  onExploreCollectedWorks: () => void;
}

export const LikedWorks: React.FC<LikedWorksProps> = ({
  products,
  onToggleLiked,
  onSelectProduct,
  onNavigateToStudio,
  onExploreCollectedWorks,
}) => {
  return (
    <section className="min-h-[70vh] py-12 sm:py-16 bg-ivory-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold mb-2">
            Your Inspiration Board
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900">
            ❤️ Liked Works
          </h1>
          <div className="prism-divider w-40 mx-auto my-4">
            <span className="text-gold-500 text-xs">▲</span>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="max-w-lg mx-auto rounded-2xl border border-sand bg-white p-10 text-center shadow-sm">
            <Heart className="w-8 h-8 mx-auto mb-4 text-gold-500" />
            <h2 className="font-serif text-2xl text-forest-900 mb-2">No liked works yet</h2>
            <p className="text-sm text-forest-600 font-light mb-6">
              Save collected pieces that inspire you to create something similar.
            </p>
            <button
              type="button"
              onClick={onExploreCollectedWorks}
              className="px-6 py-3 rounded bg-forest-900 text-ivory-100 text-xs uppercase tracking-wider font-semibold"
            >
              Browse Collected Works
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <article key={product.id} className="boutique-card relative rounded-xl overflow-hidden bg-white">
                <button type="button" onClick={() => onSelectProduct(product)} className="block w-full aspect-[4/5] overflow-hidden bg-ivory-100">
                  <img src={product.images[0]} alt={product.imageAlts?.[0] || `${product.name} collected work`} loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLiked(product.id)}
                  className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-forest-900 border border-gold-400 text-gold-300 shadow-sm flex items-center justify-center"
                  aria-label="Remove from liked"
                >
                  <Heart className="w-4 h-4" fill="currentColor" />
                </button>
                <div className="p-5 text-center">
                  <h2 className="font-serif text-xl text-forest-900 mb-1">{product.name}</h2>
                  <p className="text-xs uppercase tracking-wider font-semibold text-gold-600 mb-4">Sold Out</p>
                  <button
                    type="button"
                    onClick={onNavigateToStudio}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-forest-800 hover:text-gold-600"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Enquire for Similar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
