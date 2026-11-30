import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  FulfilmentMode,
  FULFILMENT_MODES,
  ItemCondition,
  MarketplaceItem,
  MODE_LABELS,
  Occasion,
} from '../types/marketplace';
import { ProductCard } from './ProductCard';

export type PriceFilterRange =
  | 'all'
  | 'rent-under-500'
  | 'rent-500-1500'
  | 'rent-1500-plus'
  | 'buy-under-10000'
  | 'buy-10000-plus';

export type FormalsCategory = 'all' | 'womens' | 'mens' | 'footwear' | 'accessories';

export const FORMALS_CATEGORY_LABELS: Record<Exclude<FormalsCategory, 'all'>, string> = {
  womens: "Women's Wear",
  mens: "Men's Wear",
  footwear: 'Footwear',
  accessories: 'Accessories',
};

export type TravelCategory =
  | 'all'
  | 'winter'
  | 'beach'
  | 'summer'
  | 'luggage'
  | 'accessories'
  | 'tech'
  | 'adventure'
  | 'beauty'
  | 'international';

export const TRAVEL_CATEGORY_LABELS: Record<Exclude<TravelCategory, 'all'>, string> = {
  winter: 'Winter Wear',
  beach: 'Beach & Tropical',
  summer: 'Summer Clothing',
  luggage: 'Luggage & Organisers',
  accessories: 'Travel Accessories',
  tech: 'Tech & Gadgets',
  adventure: 'Adventure & Outdoor',
  beauty: 'Beauty & Personal Care',
  international: 'International Essentials',
};

export type PartyCategory =
  | 'all'
  | 'outfits'
  | 'footwear'
  | 'accessories'
  | 'birthday'
  | 'bachelorette'
  | 'drinkware'
  | 'games'
  | 'hosting'
  | 'themed'
  | 'equipment';

export const PARTY_CATEGORY_LABELS: Record<Exclude<PartyCategory, 'all'>, string> = {
  outfits: 'Party Dresses & Outfits',
  footwear: 'Party Footwear',
  accessories: 'Party Accessories',
  birthday: 'Birthday Decorations',
  bachelorette: 'Bachelorette & Bride-to-Be',
  drinkware: 'Drinkware & Barware',
  games: 'House Party & Game Night',
  hosting: 'Hosting & Table Decor',
  themed: 'Festive & Themed Essentials',
  equipment: 'Event Equipment & Lighting',
};

export type PhotoshootCategory =
  | 'all'
  | 'cameras'
  | 'lighting'
  | 'content'
  | 'video'
  | 'social'
  | 'studio'
  | 'podcast'
  | 'drones';

export const PHOTOSHOOT_CATEGORY_LABELS: Record<Exclude<PhotoshootCategory, 'all'>, string> = {
  cameras: 'Cameras & Photography',
  lighting: 'Lighting Equipment',
  content: 'Content Creation Gear',
  video: 'Video Production',
  social: 'Instagram & Social Media',
  studio: 'Studio & Photoshoot Accs',
  podcast: 'Podcast & YouTube',
  drones: 'Drones & Special Gear',
};

export type FitnessCategory =
  | 'all'
  | 'home'
  | 'gym'
  | 'yoga'
  | 'racket'
  | 'team'
  | 'cycling'
  | 'water'
  | 'tech';

export const FITNESS_CATEGORY_LABELS: Record<Exclude<FitnessCategory, 'all'>, string> = {
  home: 'Home Fitness Equipment',
  gym: 'Gym & Strength Training',
  yoga: 'Yoga & Wellness',
  racket: 'Badminton & Tennis',
  team: 'Cricket & Team Sports',
  cycling: 'Cycling & Outdoor Sports',
  water: 'Adventure & Water Sports',
  tech: 'Sports & Fitness Tech',
};

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  items: MarketplaceItem[];
  selectedOccasion: Occasion | 'All';
  selectedFormalsCategory: FormalsCategory;
  onSelectFormalsCategory: (category: FormalsCategory) => void;
  selectedTravelCategory: TravelCategory;
  onSelectTravelCategory: (category: TravelCategory) => void;
  selectedPartyCategory: PartyCategory;
  onSelectPartyCategory: (category: PartyCategory) => void;
  selectedPhotoshootCategory: PhotoshootCategory;
  onSelectPhotoshootCategory: (category: PhotoshootCategory) => void;
  selectedFitnessCategory: FitnessCategory;
  onSelectFitnessCategory: (category: FitnessCategory) => void;
  selectedSort: SortOption;
  onSelectSort: (sort: SortOption) => void;
  selectedMode: FulfilmentMode | 'all';
  onSelectMode: (mode: FulfilmentMode | 'all') => void;
  selectedPriceRange: PriceFilterRange;
  onSelectPriceRange: (priceRange: PriceFilterRange) => void;
  selectedLocation: string;
  onSelectLocation: (location: string) => void;
  availableLocations: string[];
  selectedCondition: ItemCondition | 'all';
  onSelectCondition: (condition: ItemCondition | 'all') => void;
  availableConditions: ItemCondition[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  onSelectItem: (item: MarketplaceItem) => void;
  loading: boolean;
  error: string | null;
}

export function CatalogSection({
  items,
  selectedOccasion,
  selectedFormalsCategory,
  onSelectFormalsCategory,
  selectedTravelCategory,
  onSelectTravelCategory,
  selectedPartyCategory,
  onSelectPartyCategory,
  selectedPhotoshootCategory,
  onSelectPhotoshootCategory,
  selectedFitnessCategory,
  onSelectFitnessCategory,
  selectedSort,
  onSelectSort,
  selectedMode,
  onSelectMode,
  selectedPriceRange,
  onSelectPriceRange,
  selectedLocation,
  onSelectLocation,
  availableLocations,
  selectedCondition,
  onSelectCondition,
  availableConditions,
  searchQuery,
  onSearchChange,
  onResetFilters,
  onSelectItem,
  loading,
  error,
}: CatalogSectionProps) {
  const hasActiveFilters =
    selectedOccasion !== 'All' ||
    selectedFormalsCategory !== 'all' ||
    selectedTravelCategory !== 'all' ||
    selectedPartyCategory !== 'all' ||
    selectedPhotoshootCategory !== 'all' ||
    selectedFitnessCategory !== 'all' ||
    selectedSort !== 'featured' ||
    selectedMode !== 'all' ||
    selectedPriceRange !== 'all' ||
    selectedLocation !== 'all' ||
    selectedCondition !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-6 pb-20">
      {/* Toolbar: Access Mode Tabs, Search & Attribute Filters */}
      <div className="py-6 border-y border-[#E5DDD0] mb-10 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Access mode filter"
            className="flex flex-wrap items-center gap-1.5 bg-[#F2ECE1] p-1 rounded-xl border border-[#E5DDD0]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedMode === 'all'}
              onClick={() => onSelectMode('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedMode === 'all'
                  ? 'bg-[#1F2120] text-[#FAF7F2]'
                  : 'text-[#5C605B] hover:text-[#1F2120]'
              }`}
            >
              All Ways
            </button>
            {FULFILMENT_MODES.map((mode) => {
              const active = selectedMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectMode(mode)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#5F7464] text-[#FAF7F2]'
                      : 'text-[#5C605B] hover:text-[#1F2120]'
                  }`}
                >
                  {MODE_LABELS[mode]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1 lg:w-72">
              <Search className="w-4 h-4 text-[#5C605B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items, cities, occasions..."
                aria-label="Search marketplace items"
                className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-sm text-[#1F2120] placeholder:text-[#5C605B] focus:outline-none focus:border-[#5F7464]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C605B] hover:text-[#1F2120] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <span className="text-xs text-[#5C605B] tabular-nums whitespace-nowrap shrink-0">
              {items.length} {items.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>
        </div>

        {/* Secondary Filter Row: Price, Location, Condition */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C605B]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5F7464]" />
              <span>Filter by</span>
            </span>

            <select
              aria-label="Filter by price"
              value={selectedPriceRange}
              onChange={(e) => onSelectPriceRange(e.target.value as PriceFilterRange)}
              className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
            >
              <option value="all">All Prices</option>
              <option value="rent-under-500">Rent: Under ₹500/day</option>
              <option value="rent-500-1500">Rent: ₹500 – ₹1,500/day</option>
              <option value="rent-1500-plus">Rent: ₹1,500+/day</option>
              <option value="buy-under-10000">Buy: Under ₹10,000</option>
              <option value="buy-10000-plus">Buy: ₹10,000+</option>
            </select>

            <select
              aria-label="Filter by location"
              value={selectedLocation}
              onChange={(e) => onSelectLocation(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
            >
              <option value="all">All Locations (India)</option>
              {availableLocations.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            {selectedOccasion === 'Formals' && (
              <select
                aria-label="Filter by formal wear category"
                value={selectedFormalsCategory}
                onChange={(e) => onSelectFormalsCategory(e.target.value as FormalsCategory)}
                className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
              >
                <option value="all">All Formals Categories</option>
                <option value="womens">{FORMALS_CATEGORY_LABELS.womens}</option>
                <option value="mens">{FORMALS_CATEGORY_LABELS.mens}</option>
                <option value="footwear">{FORMALS_CATEGORY_LABELS.footwear}</option>
                <option value="accessories">{FORMALS_CATEGORY_LABELS.accessories}</option>
              </select>
            )}

            {selectedOccasion === 'Travel' && (
              <select
                aria-label="Filter by travel product type"
                value={selectedTravelCategory}
                onChange={(e) => onSelectTravelCategory(e.target.value as TravelCategory)}
                className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
              >
                <option value="all">All Travel Categories</option>
                {(Object.keys(TRAVEL_CATEGORY_LABELS) as Array<Exclude<TravelCategory, 'all'>>).map(
                  (key) => (
                    <option key={key} value={key}>
                      {TRAVEL_CATEGORY_LABELS[key]}
                    </option>
                  )
                )}
              </select>
            )}

            {selectedOccasion === 'Party' && (
              <select
                aria-label="Filter by party product type"
                value={selectedPartyCategory}
                onChange={(e) => onSelectPartyCategory(e.target.value as PartyCategory)}
                className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
              >
                <option value="all">All Party Categories</option>
                {(Object.keys(PARTY_CATEGORY_LABELS) as Array<Exclude<PartyCategory, 'all'>>).map(
                  (key) => (
                    <option key={key} value={key}>
                      {PARTY_CATEGORY_LABELS[key]}
                    </option>
                  )
                )}
              </select>
            )}

            {selectedOccasion === 'Photoshoot & Content Creation' && (
              <select
                aria-label="Filter by photoshoot and creator gear category"
                value={selectedPhotoshootCategory}
                onChange={(e) => onSelectPhotoshootCategory(e.target.value as PhotoshootCategory)}
                className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
              >
                <option value="all">All Creator Categories</option>
                {(
                  Object.keys(PHOTOSHOOT_CATEGORY_LABELS) as Array<
                    Exclude<PhotoshootCategory, 'all'>
                  >
                ).map((key) => (
                  <option key={key} value={key}>
                    {PHOTOSHOOT_CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            )}

            {selectedOccasion === 'Fitness & Sports' && (
              <select
                aria-label="Filter by fitness and sports product type"
                value={selectedFitnessCategory}
                onChange={(e) => onSelectFitnessCategory(e.target.value as FitnessCategory)}
                className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
              >
                <option value="all">All Fitness & Sports Categories</option>
                {(
                  Object.keys(FITNESS_CATEGORY_LABELS) as Array<
                    Exclude<FitnessCategory, 'all'>
                  >
                ).map((key) => (
                  <option key={key} value={key}>
                    {FITNESS_CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by condition"
              value={selectedCondition}
              onChange={(e) => onSelectCondition(e.target.value as ItemCondition | 'all')}
              className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
            >
              <option value="all">All Conditions</option>
              {availableConditions.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort products"
              value={selectedSort}
              onChange={(e) => onSelectSort(e.target.value as SortOption)}
              className="px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] focus:outline-none focus:border-[#5F7464] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Recently Listed</option>
              <option value="price-asc">Sort: Price Low to High</option>
              <option value="price-desc">Sort: Price High to Low</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-[#5F7464] hover:text-[#1F2120] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-8 p-5 rounded-xl bg-[#F2ECE1] border border-[#C8B9A6] text-sm text-[#1F2120]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#F2ECE1] border border-[#E5DDD0] overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-[#EAE1D3]" />
              <div className="p-6 space-y-3">
                <div className="h-3 w-1/2 bg-[#E5DDD0] rounded" />
                <div className="h-5 w-3/4 bg-[#E5DDD0] rounded" />
                <div className="h-3 w-full bg-[#E5DDD0] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-12 text-center space-y-4">
          <h3 className="font-editorial text-2xl font-semibold text-[#1F2120]">
            No pieces match this filter yet
          </h3>
          <p className="text-sm text-[#5C605B] max-w-md mx-auto">
            {selectedOccasion !== 'All'
              ? `Try broadening your price, location, condition, or access mode filters within ${selectedOccasion}.`
              : 'Try clearing your search query or resetting the active filters.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors cursor-pointer"
          >
            Show all items
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => (
            <ProductCard key={`${item.source}-${item.id}`} item={item} onSelect={onSelectItem} />
          ))}
        </div>
      )}
    </section>
  );
}
