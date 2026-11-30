import { OCCASIONS, Occasion, OccasionGuide } from '../types/marketplace';

interface OccasionSelectorProps {
  selectedOccasion: Occasion | 'All';
  onSelectOccasion: (occasion: Occasion | 'All') => void;
  occasions: OccasionGuide[];
}

export function OccasionSelector({
  selectedOccasion,
  onSelectOccasion,
  occasions,
}: OccasionSelectorProps) {
  const activeGuide =
    selectedOccasion === 'All'
      ? null
      : occasions.find((o) => o.id === selectedOccasion) || null;

  return (
    <section
      id="occasions-section"
      className="max-w-7xl mx-auto px-6 py-12 border-t border-[#E5DDD0]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5C605B]">
            Start With the Moment
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F2120] [text-wrap:balance]">
            What are you preparing for?
          </h2>
        </div>

        <p className="text-sm text-[#5C605B] max-w-md leading-relaxed">
          Select an occasion to filter curated pieces, neighbour-owned equipment, and ready-to-ship
          kits tailored to that exact timeframe.
        </p>
      </div>

      {/* Interactive Segmented Occasion Tabs */}
      <div
        role="tablist"
        aria-label="Occasion filter"
        className="flex flex-wrap items-center gap-2 pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedOccasion === 'All'}
          onClick={() => onSelectOccasion('All')}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedOccasion === 'All'
              ? 'bg-[#1F2120] text-[#FAF7F2]'
              : 'bg-[#F2ECE1] text-[#5C605B] hover:text-[#1F2120] hover:bg-[#EAE1D3]'
          }`}
        >
          All Occasions
        </button>

        {OCCASIONS.map((occasion) => {
          const active = selectedOccasion === occasion;
          return (
            <button
              key={occasion}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectOccasion(occasion)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#5F7464] text-[#FAF7F2]'
                  : 'bg-[#F2ECE1] text-[#5C605B] hover:text-[#1F2120] hover:bg-[#EAE1D3]'
              }`}
            >
              {occasion}
            </button>
          );
        })}
      </div>

      {/* Editorial Brief for Selected Occasion */}
      {activeGuide && (
        <div className="mt-6 bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C605B]">
              <span className="font-medium text-[#5F7464]">{activeGuide.id}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.subtitle}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Typical window: {activeGuide.typicalDuration}</span>
            </div>
            <p className="text-base text-[#1F2120] leading-relaxed">
              {activeGuide.editorialNote}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C605B]">
              <span className="font-medium text-[#1F2120]">Essentials:</span>
              {activeGuide.essentials.map((ess, idx) => (
                <span key={ess} className="inline-flex items-center gap-3">
                  <span>{ess}</span>
                  {idx < activeGuide.essentials.length - 1 && (
                    <span aria-hidden="true">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:text-right border-t lg:border-t-0 lg:border-l border-[#E0D6C6] pt-4 lg:pt-0 lg:pl-6">
            <p className="font-editorial text-3xl font-semibold text-[#1F2120] tabular-nums">
              {activeGuide.avgSavingsPercent}% less
            </p>
            <p className="text-xs text-[#5C605B] mt-1">
              Average cost compared to buying new
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
