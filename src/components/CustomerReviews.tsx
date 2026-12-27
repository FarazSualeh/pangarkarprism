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
  { src: '/assets/Review7.png', alt: 'Customer review screenshot 7' },
  { src: '/assets/Review8.png', alt: 'Customer review screenshot 8' },
  { src: '/assets/Review9.png', alt: 'Customer review screenshot 9' },
  { src: '/assets/Review10.png', alt: 'Customer review screenshot 10' },
  { src: '/assets/Review11.png', alt: 'Customer review screenshot 11' },
];

export const CustomerReviews: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startIndex: number;
    direction: 'horizontal' | 'vertical' | null;
  } | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const wrappedIndex = ((index % reviews.length) + reviews.length) % reviews.length;
    const slide = track.children[wrappedIndex] as HTMLElement | undefined;
    if (!slide) return;

    setCurrentIndex(wrappedIndex);
    track.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
  };

  const getNearestSlideIndex = (track: HTMLDivElement) => {
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const distance = Math.abs((child as HTMLElement).offsetLeft - track.scrollLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    setCurrentIndex(getNearestSlideIndex(track));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return;

    const track = trackRef.current;
    if (!track) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScrollLeft: track.scrollLeft,
      startIndex: currentIndex,
      direction: null,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !track) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.direction && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 8) {
      drag.direction =
        Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';
    }

    if (drag.direction === 'horizontal') {
      event.preventDefault();
      track.scrollLeft = drag.startScrollLeft - deltaX;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !track) return;

    const deltaX = event.clientX - drag.startX;
    const swipeThreshold = 45;

    if (drag.direction === 'horizontal') {
      if (drag.startIndex === reviews.length - 1 && deltaX < -swipeThreshold) {
        goToSlide(0);
      } else if (drag.startIndex === 0 && deltaX > swipeThreshold) {
        goToSlide(reviews.length - 1);
      } else {
        goToSlide(getNearestSlideIndex(track));
      }
    }

    dragRef.current = null;
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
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
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="flex touch-pan-y snap-x snap-mandatory items-start gap-4 overflow-x-auto overscroll-x-contain px-4 pb-6 scrollbar-hide sm:gap-6 sm:px-6"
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
            className="absolute left-0 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border border-sand bg-white/95 p-3 text-forest-800 shadow-lg transition hover:border-gold-500 hover:text-gold-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 md:flex"
            aria-label="Previous customer review"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => goToSlide(currentIndex + 1)}
            className="absolute right-0 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border border-sand bg-white/95 p-3 text-forest-800 shadow-lg transition hover:border-gold-500 hover:text-gold-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 md:flex"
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
