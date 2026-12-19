'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const reviews = [
  { src: '/assets/Review1.png', alt: 'Customer review screenshot 1' },
  { src: '/assets/Review2.png', alt: 'Customer review screenshot 2' },
  { src: '/assets/Review3.png', alt: 'Customer review screenshot 3' },
  { src: '/assets/Review4.png', alt: 'Customer review screenshot 4' },
  { src: '/assets/Review5.png', alt: 'Customer review screenshot 5' },
  { src: '/assets/Review6.png', alt: 'Customer review screenshot 6' },
];

export const CustomerReviews: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const boundedIndex = Math.max(0, Math.min(index, reviews.length - 1));
    const slide = track.children[boundedIndex] as HTMLElement | undefined;
    if (!slide) return;

    setCurrentIndex(boundedIndex);
    track.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const distance = Math.abs((child as HTMLElement).offsetLeft - track.scrollLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    setCurrentIndex(nearestIndex);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    }
  };

  return (
    <section
      id="customer-reviews"
      className="scroll-mt-28 bg-ivory-100 py-16 sm:py-24"
      aria-labelledby="customer-reviews-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
            Loved by Our Customers
          </p>
          <h2
            id="customer-reviews-title"
            className="text-3xl font-serif tracking-tight text-forest-900 sm:text-4xl lg:text-5xl"
          >
            Customer Reviews
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-forest-600 sm:text-base">
            Explore real customer feedback and moments shared with Pangarkar Prism.
          </p>
        </div>

        <div className="relative">
          <div
            ref={trackRef}
            id="customer-review-carousel"
            role="region"
            aria-label="Customer review carousel"
            aria-roledescription="carousel"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            className="flex touch-pan-x snap-x snap-mandatory items-start gap-4 overflow-x-auto overscroll-x-contain px-4 pb-6 scrollbar-hide sm:gap-6 sm:px-6"
          >
            {reviews.map((review, index) => (
              <article
                key={review.src}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${reviews.length}`}
                className="relative h-[70vh] min-h-[480px] max-h-[760px] w-[86vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-sand bg-ivory-200 shadow-lg sm:w-[420px]"
              >
                <Image
                  src={review.src}
                  alt={review.alt}
                  fill
                  sizes="(max-width: 640px) 86vw, 420px"
                  className="object-contain"
                />
              </article>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToSlide(currentIndex - 1)}
            disabled={currentIndex === 0}
            className="absolute left-0 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border border-sand bg-white/95 p-3 text-forest-800 shadow-lg transition hover:border-gold-500 hover:text-gold-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-35 md:flex"
            aria-label="Previous customer review"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => goToSlide(currentIndex + 1)}
            disabled={currentIndex === reviews.length - 1}
            className="absolute right-0 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border border-sand bg-white/95 p-3 text-forest-800 shadow-lg transition hover:border-gold-500 hover:text-gold-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-35 md:flex"
            aria-label="Next customer review"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-center gap-2" aria-label="Choose a customer review">
          {reviews.map((review, index) => (
            <button
              key={review.src}
              type="button"
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 ${
                currentIndex === index
                  ? 'w-7 bg-gold-500'
                  : 'w-2 bg-sand hover:bg-gold-400'
              }`}
              aria-label={`Show customer review ${index + 1}`}
              aria-current={currentIndex === index ? 'true' : undefined}
            />
          ))}
        </div>

        <p className="mt-4 text-center text-xs uppercase tracking-[0.18em] text-forest-500 md:hidden">
          Swipe to explore
        </p>
        <p className="sr-only" aria-live="polite">
          Showing customer review {currentIndex + 1} of {reviews.length}
        </p>
      </div>
    </section>
  );
};
