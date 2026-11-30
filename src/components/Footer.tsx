import { OCCASIONS, Occasion } from '../types/marketplace';
import { ActiveRoute } from './Navbar';

export function HowItWorksSection({ onListItem }: { onListItem: () => void }) {
  const steps = [
    {
      num: '01.',
      title: 'Pick your occasion, not a category',
      body: 'Start with the real-world moment—a Jaipur wedding, a formal boardroom review, or a Coorg weekend—so you only see things suited for that window.',
    },
    {
      num: '02.',
      title: 'Choose how temporarily you need it',
      body: 'Rent by the day, borrow with a refundable security deposit from a neighbour, buy pre-loved for recurring trips, or pick up brand-new.',
    },
    {
      num: '03.',
      title: 'Return cleanly or list your own',
      body: 'Once the moment passes, send it back or list your own rarely used cameras, blazers, and festivewear so nothing gathers dust in storage.',
    },
  ];

  return (
    <section className="bg-[#F2ECE1] border-t border-[#E5DDD0] py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5F7464]">
              Designed for Circular Living
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F2120] [text-wrap:balance]">
              Less clutter in your wardrobe. More room for every moment.
            </h2>
          </div>

          <button
            type="button"
            onClick={onListItem}
            className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            Share an idle item
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#E0D6C6]">
          {steps.map((step) => (
            <div key={step.num} className="space-y-3">
              <p className="font-editorial text-2xl font-semibold text-[#5F7464]">
                {step.num}
              </p>
              <h3 className="text-base font-semibold text-[#1F2120]">{step.title}</h3>
              <p className="text-sm text-[#5C605B] leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface FooterProps {
  onNavigate: (route: ActiveRoute) => void;
  onSelectOccasion: (occasion: Occasion) => void;
}

export function Footer({ onNavigate, onSelectOccasion }: FooterProps) {
  return (
    <footer className="bg-[#1F2120] text-[#FAF7F2] py-14">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
        <div className="md:col-span-5 space-y-3">
          <p className="font-editorial text-2xl font-semibold tracking-[0.06em]">JUST ONCE</p>
          <p className="text-sm text-[#D6D2CA] max-w-sm leading-relaxed">
            You don&apos;t always need to own it. Sometimes, you just need it once. Built for
            conscious urban living across India.
          </p>
        </div>

        <div className="md:col-span-4 space-y-3">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#A7ACA5]">
            Occasions
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm text-[#D6D2CA]">
            {OCCASIONS.map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => {
                  onSelectOccasion(occ);
                  onNavigate('occasions');
                }}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#A7ACA5]">
            Marketplace
          </p>
          <div className="flex flex-col gap-2 text-sm text-[#D6D2CA]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              Explore catalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('list')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              List your item
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              Manage dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A7ACA5]">
        <span>JUST ONCE Marketplace · Bengaluru · Mumbai · New Delhi · Pune · Hyderabad</span>
        <span>Situation-based access, built cleanly.</span>
      </div>
    </footer>
  );
}
