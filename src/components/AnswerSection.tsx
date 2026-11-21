import React from 'react';

const answers = [
  {
    question: 'Does Pangarkar Prism create bespoke fashion pieces?',
    answer:
      'Yes. Pangarkar Prism creates personalized fashion through the bespoke customization studio, with choices for fabric, color, silhouette, measurements, and monograms.',
  },
  {
    question: 'Can a sold-out collected work be purchased?',
    answer:
      'A sold-out piece is displayed as a portfolio example and cannot be purchased directly. Customers can request a similar bespoke creation through the customization studio.',
  },
  {
    question: 'How do customers enquire with the atelier?',
    answer:
      'Customers can submit a detailed enquiry through the customization or contact page and continue the conversation through the configured WhatsApp concierge.',
  },
];

export const AnswerSection: React.FC = () => {
  return (
    <section className="border-y border-sand/70 bg-ivory-100 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
            Questions about the atelier
          </p>
          <h2 className="font-serif text-3xl text-forest-900 sm:text-4xl">
            Pangarkar Prism Answers
          </h2>
        </div>
        <div className="mt-8 divide-y divide-sand rounded-2xl border border-sand bg-white px-5 sm:px-8">
          {answers.map((item) => (
            <article key={item.question} className="py-5">
              <h3 className="font-serif text-lg text-forest-900 sm:text-xl">{item.question}</h3>
              <p className="mt-2 text-sm font-light leading-relaxed text-forest-600">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
