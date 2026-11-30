import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  onExploreOccasions: () => void;
  onListItem: () => void;
}

export function HeroSection({ onExploreOccasions, onListItem }: HeroSectionProps) {
  return (
    <section className="max-w-7xl mx-auto px-6 pt-10 pb-14 lg:pt-14 lg:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col justify-between py-2">
          <div className="space-y-6">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5F7464]">
              Curated Temporary Marketplace
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1F2120] [text-wrap:balance]">
              You don&apos;t always need to own it. Sometimes, you just need it once.
            </h1>
            <p className="text-base sm:text-lg text-[#5C605B] leading-relaxed max-w-xl">
              From a red Banarasi saree, Haldi sharara, or tailored blazer to travel gear, party
              decor, creator cameras &amp; lighting, or home gym, cycling &amp; sports gear—rent,
              borrow, buy second-hand, or buy new across India.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={onExploreOccasions}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-sm font-medium hover:bg-[#4A5D4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F2120]"
              >
                <span>Browse by occasion</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onListItem}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#1F2120] hover:text-[#5F7464] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>List an idle item</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Grounded 3-Column Metrics Strip */}
          <div className="grid grid-cols-3 gap-6 pt-10 mt-10 border-t border-[#E5DDD0]">
            <div>
              <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F2120] tabular-nums">
                6
              </p>
              <p className="text-xs sm:text-sm text-[#5C605B] mt-1">Life occasions</p>
            </div>
            <div>
              <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F2120] tabular-nums">
                4
              </p>
              <p className="text-xs sm:text-sm text-[#5C605B] mt-1">Ways to access</p>
            </div>
            <div>
              <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F2120] tabular-nums">
                85%
              </p>
              <p className="text-xs sm:text-sm text-[#5C605B] mt-1">Avg. saved vs. retail</p>
            </div>
          </div>
        </div>

        {/* Right Editorial Image Column */}
        <div className="lg:col-span-6">
          <div className="h-72 sm:h-96 lg:h-full min-h-[380px] w-full rounded-2xl overflow-hidden bg-[#F2ECE1] border border-[#E5DDD0]">
            <img
              src="/src/assets/images/hero_editorial_trunk_1795856702863.jpg"
              alt="Curated occasion wardrobe and studio gear in a sunlit Indian apartment"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
