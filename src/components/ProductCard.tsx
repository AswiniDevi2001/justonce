import { ArrowUpRight } from 'lucide-react';
import { MarketplaceItem, MODE_LABELS } from '../types/marketplace';
import { formatINR } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  item: MarketplaceItem;
  onSelect: (item: MarketplaceItem) => void;
}

function getLeadPricing(item: MarketplaceItem): { label: string; value: string } {
  if (item.modes.includes('rent') && item.rentPricePerDay > 0) {
    return { label: 'Rent from', value: `${formatINR(item.rentPricePerDay)}/day` };
  }
  if (item.modes.includes('borrow')) {
    return {
      label: 'Borrow deposit',
      value: item.borrowDeposit > 0 ? formatINR(item.borrowDeposit) : 'Free to borrow',
    };
  }
  if (item.modes.includes('secondhand') && item.secondhandPrice > 0) {
    return { label: 'Pre-loved', value: formatINR(item.secondhandPrice) };
  }
  return {
    label: 'Buy new',
    value: formatINR(item.newPrice || item.retailPrice),
  };
}

export function ProductCard({ item, onSelect }: ProductCardProps) {
  const lead = getLeadPricing(item);
  const modeSummary = item.modes.map((m) => MODE_LABELS[m]).join(' · ');

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      className="group bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5F7464]"
    >
      {/* 4:3 Product Imagery (~68% visual weight) */}
      <div
        className={`aspect-[4/3] w-full overflow-hidden ${
          item.occasion === 'Party' ||
          item.occasion === 'Photoshoot & Content Creation' ||
          item.occasion === 'Fitness & Sports'
            ? 'bg-[#F2EDE4]'
            : 'bg-[#EAE1D3]'
        }`}
      >
        <ProductVisual
          imageUrl={item.imageUrl}
          title={item.title}
          occasion={item.occasion}
          illustrationKey={item.illustrationKey}
          className={
            item.occasion === 'Party' ||
            item.occasion === 'Photoshoot & Content Creation' ||
            item.occasion === 'Fitness & Sports'
              ? ''
              : 'transition-transform duration-300 group-hover:scale-[1.02]'
          }
        />
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          {/* Unboxed Metadata Line */}
          <div className="flex items-center gap-2 text-xs text-[#5C605B]">
            <span className="font-medium text-[#5F7464]">{item.occasion}</span>
            <span aria-hidden="true">·</span>
            <span>{item.condition}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.ownerCity}</span>
          </div>

          <h3 className="text-lg font-semibold text-[#1F2120] leading-snug">
            {item.title}
          </h3>

          <p className="text-sm text-[#5C605B] line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E0D6C6] flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#5C605B]">{lead.label}</p>
            <p className="text-base font-semibold text-[#1F2120] tabular-nums mt-0.5">
              {lead.value}
            </p>
            <p className="text-[11px] text-[#5C605B] mt-1 truncate max-w-[185px]">
              {modeSummary}
            </p>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1F2120] group-hover:text-[#5F7464] transition-colors whitespace-nowrap shrink-0">
            <span>View options</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
