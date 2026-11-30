import { useMemo, useState } from 'react';
import {
  CatalogSection,
  FitnessCategory,
  FormalsCategory,
  PartyCategory,
  PhotoshootCategory,
  PriceFilterRange,
  SortOption,
  TravelCategory,
} from './components/CatalogSection';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer, HowItWorksSection } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ListItemView } from './components/ListItemView';
import { ActiveRoute, Navbar } from './components/Navbar';
import { OccasionSelector } from './components/OccasionSelector';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AuthProvider } from './context/AuthContext';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import {
  CONDITIONS,
  FulfilmentMode,
  ItemCondition,
  MarketplaceItem,
  Occasion,
} from './types/marketplace';

function extractCities(rawCity: string): string[] {
  return rawCity
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

function inferFormalsCategory(item: MarketplaceItem): Exclude<FormalsCategory, 'all'> {
  if (item.id.startsWith('curated_formal_w_')) return 'womens';
  if (
    item.id.startsWith('curated_formal_m_') ||
    item.id === 'curated_interview_black_blazer' ||
    item.id === 'curated_interview_blue_blazer' ||
    item.id === 'curated_interview_white_shirt' ||
    item.id === 'curated_interview_blazer'
  ) {
    return 'mens';
  }
  if (item.id.startsWith('curated_formal_fw_')) return 'footwear';
  if (item.id.startsWith('curated_formal_acc_') || item.id === 'curated_interview_ties') {
    return 'accessories';
  }

  const hay = `${item.title} ${item.description}`.toLowerCase();
  if (/\b(oxford|derby|derbies|loafer|monk|pump|heels?|ballet|flat|shoe|shoes|brogue)\b/.test(hay)) {
    return 'footwear';
  }
  if (
    /\b(tie|ties|bow tie|bowtie|belt|cufflink|cufflinks|pocket square|watch|laptop bag|handbag|tote|briefcase|scarf|cardholder|tie bar|folio|satchel)\b/.test(
      hay
    )
  ) {
    return 'accessories';
  }
  if (/\b(women|women's|woman|blouse|skirt|kurta|dress|co-ord|coord|ladies)\b/.test(hay)) {
    return 'womens';
  }
  return 'mens';
}

function inferTravelCategory(item: MarketplaceItem): Exclude<TravelCategory, 'all'> {
  if (item.id.startsWith('curated_travel_win_') || item.id === 'curated_travel_winter_wear') {
    return 'winter';
  }
  if (item.id.startsWith('curated_travel_beach_') || item.id === 'curated_travel_beach_wear') {
    return 'beach';
  }
  if (item.id.startsWith('curated_travel_sum_')) {
    return 'summer';
  }
  if (
    item.id.startsWith('curated_travel_lug_') ||
    item.id === 'curated_travel_trolley' ||
    item.id === 'curated_travel_duffle' ||
    item.id === 'curated_travel_organizers'
  ) {
    return 'luggage';
  }
  if (item.id.startsWith('curated_travel_acc_')) {
    return 'accessories';
  }
  if (item.id.startsWith('curated_travel_tech_')) {
    return 'tech';
  }
  if (item.id.startsWith('curated_travel_adv_') || item.id === 'curated_travel_himalayan_kit') {
    return 'adventure';
  }
  if (item.id.startsWith('curated_travel_beauty_')) {
    return 'beauty';
  }
  if (item.id.startsWith('curated_travel_intl_')) {
    return 'international';
  }

  const hay = `${item.title} ${item.description}`.toLowerCase();
  if (/\b(puffer|overcoat|coat|thermal|sweater|turtleneck|fleece|ski|snow|beanie|gloves|earmuff|muffler)\b/.test(hay)) {
    return 'winter';
  }
  if (/\b(swimsuit|bikini|kaftan|sarong|snorkel|beach|straw|raffia|sandal)\b/.test(hay)) {
    return 'beach';
  }
  if (/\b(passport|rfid|adapter|voltage|currency|visa|international)\b/.test(hay)) {
    return 'international';
  }
  if (/\b(toiletry|hair dryer|straightener|shaver|mirror|skincare|makeup|grooming)\b/.test(hay)) {
    return 'beauty';
  }
  if (/\b(tent|sleeping bag|hiking|trekking|pole|binocular|headlamp|camp|hammock|dry bag)\b/.test(hay)) {
    return 'adventure';
  }
  if (/\b(headphone|earbud|power bank|e-reader|camera|tripod|selfie|speaker|scale|tracker)\b/.test(hay)) {
    return 'tech';
  }
  if (/\b(suitcase|trolley|duffle|duffel|backpack|packing cube|jewellery|laundry|luggage|organiser|organizer)\b/.test(hay)) {
    return 'luggage';
  }
  if (/\b(sunglass|pillow|eye mask|umbrella|raincoat|flask|bottle|sling|blanket)\b/.test(hay)) {
    return 'accessories';
  }
  return 'summer';
}

function inferPartyCategory(item: MarketplaceItem): Exclude<PartyCategory, 'all'> {
  if (item.id.startsWith('curated_party_out_') || item.id === 'curated_party_black_bodycon') {
    return 'outfits';
  }
  if (
    item.id.startsWith('curated_party_fw_') ||
    item.id === 'curated_party_boots' ||
    item.id === 'curated_party_heels'
  ) {
    return 'footwear';
  }
  if (item.id.startsWith('curated_party_acc_') || item.id === 'curated_party_black_sling') {
    return 'accessories';
  }
  if (item.id.startsWith('curated_party_bday_') || item.id === 'curated_party_birthday_decor') {
    return 'birthday';
  }
  if (item.id.startsWith('curated_party_bach_') || item.id === 'curated_party_bride_decor') {
    return 'bachelorette';
  }
  if (item.id.startsWith('curated_party_drink_') || item.id === 'curated_party_wine_glasses') {
    return 'drinkware';
  }
  if (item.id.startsWith('curated_party_game_')) {
    return 'games';
  }
  if (item.id.startsWith('curated_party_host_')) {
    return 'hosting';
  }
  if (item.id.startsWith('curated_party_theme_') || item.id === 'curated_party_diwali_decor') {
    return 'themed';
  }
  if (item.id.startsWith('curated_party_equip_')) {
    return 'equipment';
  }

  const hay = `${item.title} ${item.description}`.toLowerCase();
  if (/\b(bride|bachelorette|bridesmaid|veil|sash|tiara|squad)\b/.test(hay)) {
    return 'bachelorette';
  }
  if (/\b(birthday|balloon|neon sign|confetti|cake stand|cake topper|candle)\b/.test(hay)) {
    return 'birthday';
  }
  if (/\b(wine glass|champagne|martini|coupe|whiskey|tumbler|shaker|ice bucket|dispenser|bar tool|shot glass)\b/.test(hay)) {
    return 'drinkware';
  }
  if (/\b(karaoke|board game|card game|speaker|projector|disco ball|mic|microphone)\b/.test(hay)) {
    return 'games';
  }
  if (/\b(tablecloth|runner|cutlery|platter|dessert stand|napkin|vase|candle holder|serving bowl|grazing tray)\b/.test(hay)) {
    return 'hosting';
  }
  if (/\b(halloween|masquerade|retro|disco blazer|christmas|wreath|glow|diwali|urli|diya)\b/.test(hay)) {
    return 'themed';
  }
  if (/\b(cocktail table|chiavari|chair|canopy|tent|ring light|photo booth|uplight|stage light)\b/.test(hay)) {
    return 'equipment';
  }
  if (/\b(heel|stiletto|boot|sandal|loafer|pump|flat)\b/.test(hay)) {
    return 'footwear';
  }
  if (/\b(earring|ring|cuff|bracelet|necklace|clutch|handbag|sling|hairband|sunglass|brooch|scarf|watch)\b/.test(hay)) {
    return 'accessories';
  }
  return 'outfits';
}

function inferPhotoshootCategory(item: MarketplaceItem): Exclude<PhotoshootCategory, 'all'> {
  if (
    item.id.startsWith('curated_photo_cam_') ||
    item.id === 'curated_photoshoot_polaroid' ||
    item.id === 'curated_photoshoot_disposable' ||
    item.id === 'curated_photoshoot_camera'
  ) {
    return 'cameras';
  }
  if (
    item.id.startsWith('curated_photo_light_') ||
    item.id === 'curated_photoshoot_lighting'
  ) {
    return 'lighting';
  }
  if (
    item.id.startsWith('curated_photo_content_') ||
    item.id === 'curated_photoshoot_tripod' ||
    item.id === 'curated_photoshoot_selfie_stand'
  ) {
    return 'content';
  }
  if (item.id.startsWith('curated_photo_video_')) return 'video';
  if (item.id.startsWith('curated_photo_social_')) return 'social';
  if (item.id.startsWith('curated_photo_studio_')) return 'studio';
  if (item.id.startsWith('curated_photo_podcast_')) return 'podcast';
  if (item.id.startsWith('curated_photo_drone_')) return 'drones';

  const hay = `${item.title} ${item.description}`.toLowerCase();
  if (/\b(drone|fpv|360-degree|360 degree|underwater|projector)\b/.test(hay)) return 'drones';
  if (/\b(podcast|boom arm|audio interface|acoustic|sound recorder|youtube studio)\b/.test(hay)) {
    return 'podcast';
  }
  if (/\b(umbrella|c-stand|sandbag|muslin|boucle|shooting table|stool)\b/.test(hay)) return 'studio';
  if (/\b(lightbox|turntable|riser|overhead|flatlay|travertine|phone lens|smartphone gimbal)\b/.test(hay)) {
    return 'social';
  }
  if (/\b(cinema|cage|matte box|follow focus|slider|green screen|backdrop stand|video recording kit)\b/.test(hay)) {
    return 'video';
  }
  if (/\b(ring light|softbox|led panel|rgb|strobe|beauty dish|reflector|diffuser)\b/.test(hay)) {
    return 'lighting';
  }
  if (/\b(tripod|selfie|gimbal|lavalier|shotgun|teleprompter|webcam|capture card|audio mixer)\b/.test(hay)) {
    return 'content';
  }
  return 'cameras';
}

function inferFitnessCategory(item: MarketplaceItem): Exclude<FitnessCategory, 'all'> {
  if (item.id.startsWith('curated_fit_home_')) return 'home';
  if (item.id.startsWith('curated_fit_gym_')) return 'gym';
  if (item.id.startsWith('curated_fit_yoga_')) return 'yoga';
  if (item.id.startsWith('curated_fit_racket_')) return 'racket';
  if (item.id.startsWith('curated_fit_team_')) return 'team';
  if (item.id.startsWith('curated_fit_cycle_')) return 'cycling';
  if (item.id.startsWith('curated_fit_water_')) return 'water';
  if (item.id.startsWith('curated_fit_tech_')) return 'tech';

  const hay = `${item.title} ${item.description}`.toLowerCase();
  if (/\b(smartwatch|heart rate|fitness tracker|weighing scale|action camera|headphones|massage gun|gps)\b/.test(hay)) {
    return 'tech';
  }
  if (/\b(kayak|paddleboard|sup|surfboard|snorkel|diving|life jacket|swim|trekking|hiking|camping)\b/.test(hay)) {
    return 'water';
  }
  if (/\b(bicycle|bike|mtb|cycling|skateboard|roller skate|inline skate|scooter)\b/.test(hay)) {
    return 'cycling';
  }
  if (/\b(cricket|football|soccer|basketball|volleyball|shin guard)\b/.test(hay)) {
    return 'team';
  }
  if (/\b(badminton|tennis|shuttlecock|racket|racquet)\b/.test(hay)) {
    return 'racket';
  }
  if (/\b(yoga|pilates|bolster|meditation|reformer|balance board|exercise ball|stretching)\b/.test(hay)) {
    return 'yoga';
  }
  if (/\b(barbell|squat rack|power rack|weight bench|belt|lifting strap|cable|medicine ball|battle rope|suspension)\b/.test(hay)) {
    return 'gym';
  }
  return 'home';
}

function getEffectivePrice(item: MarketplaceItem, mode: FulfilmentMode | 'all'): number {
  if (mode === 'rent' && item.rentPricePerDay > 0) return item.rentPricePerDay;
  if (mode === 'secondhand' && item.secondhandPrice > 0) return item.secondhandPrice;
  if (mode === 'new' && item.newPrice > 0) return item.newPrice;
  if (mode === 'borrow' && item.borrowDeposit > 0) return item.borrowDeposit;
  if (item.modes.includes('rent') && item.rentPricePerDay > 0) return item.rentPricePerDay;
  if (item.modes.includes('secondhand') && item.secondhandPrice > 0) return item.secondhandPrice;
  if (item.modes.includes('new') && item.newPrice > 0) return item.newPrice;
  return item.borrowDeposit || item.retailPrice || 0;
}

function matchesPriceRange(item: MarketplaceItem, range: PriceFilterRange): boolean {
  switch (range) {
    case 'all':
      return true;
    case 'rent-under-500':
      return item.modes.includes('rent') && item.rentPricePerDay > 0 && item.rentPricePerDay < 500;
    case 'rent-500-1500':
      return (
        item.modes.includes('rent') &&
        item.rentPricePerDay >= 500 &&
        item.rentPricePerDay <= 1500
      );
    case 'rent-1500-plus':
      return item.modes.includes('rent') && item.rentPricePerDay > 1500;
    case 'buy-under-10000': {
      const sh = item.modes.includes('secondhand') && item.secondhandPrice > 0 && item.secondhandPrice < 10000;
      const nw = item.modes.includes('new') && item.newPrice > 0 && item.newPrice < 10000;
      return sh || nw;
    }
    case 'buy-10000-plus': {
      const sh = item.modes.includes('secondhand') && item.secondhandPrice >= 10000;
      const nw = item.modes.includes('new') && item.newPrice >= 10000;
      return sh || nw;
    }
    default:
      return true;
  }
}

function MarketplaceShell() {
  const { occasions, allVisibleItems, catalogLoading, catalogError } = useMarketplace();
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion | 'All'>('All');
  const [selectedFormalsCategory, setSelectedFormalsCategory] = useState<FormalsCategory>('all');
  const [selectedTravelCategory, setSelectedTravelCategory] = useState<TravelCategory>('all');
  const [selectedPartyCategory, setSelectedPartyCategory] = useState<PartyCategory>('all');
  const [selectedPhotoshootCategory, setSelectedPhotoshootCategory] =
    useState<PhotoshootCategory>('all');
  const [selectedFitnessCategory, setSelectedFitnessCategory] =
    useState<FitnessCategory>('all');
  const [selectedSort, setSelectedSort] = useState<SortOption>('featured');
  const [selectedMode, setSelectedMode] = useState<FulfilmentMode | 'all'>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceFilterRange>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedCondition, setSelectedCondition] = useState<ItemCondition | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<MarketplaceItem | null>(null);

  const occasionScopedItems = useMemo(() => {
    if (selectedOccasion === 'All') return allVisibleItems;
    return allVisibleItems.filter((item) => item.occasion === selectedOccasion);
  }, [allVisibleItems, selectedOccasion]);

  const availableLocations = useMemo(() => {
    const citySet = new Set<string>();
    for (const item of occasionScopedItems) {
      for (const city of extractCities(item.ownerCity)) {
        citySet.add(city);
      }
    }
    return Array.from(citySet).sort((a, b) => a.localeCompare(b));
  }, [occasionScopedItems]);

  const availableConditions = useMemo(() => {
    const present = new Set<ItemCondition>();
    for (const item of occasionScopedItems) {
      present.add(item.condition);
    }
    return CONDITIONS.filter((c) => present.has(c));
  }, [occasionScopedItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return occasionScopedItems.filter((item) => {
      if (selectedMode !== 'all' && !item.modes.includes(selectedMode)) {
        return false;
      }
      if (!matchesPriceRange(item, selectedPriceRange)) {
        return false;
      }
      if (selectedLocation !== 'all') {
        const cities = extractCities(item.ownerCity).map((c) => c.toLowerCase());
        if (!cities.includes(selectedLocation.toLowerCase())) {
          return false;
        }
      }
      if (selectedCondition !== 'all' && item.condition !== selectedCondition) {
        return false;
      }
      if (
        selectedOccasion === 'Formals' &&
        selectedFormalsCategory !== 'all' &&
        inferFormalsCategory(item) !== selectedFormalsCategory
      ) {
        return false;
      }
      if (
        selectedOccasion === 'Travel' &&
        selectedTravelCategory !== 'all' &&
        inferTravelCategory(item) !== selectedTravelCategory
      ) {
        return false;
      }
      if (
        selectedOccasion === 'Party' &&
        selectedPartyCategory !== 'all' &&
        inferPartyCategory(item) !== selectedPartyCategory
      ) {
        return false;
      }
      if (
        selectedOccasion === 'Photoshoot & Content Creation' &&
        selectedPhotoshootCategory !== 'all' &&
        inferPhotoshootCategory(item) !== selectedPhotoshootCategory
      ) {
        return false;
      }
      if (
        selectedOccasion === 'Fitness & Sports' &&
        selectedFitnessCategory !== 'all' &&
        inferFitnessCategory(item) !== selectedFitnessCategory
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.description} ${item.ownerCity} ${item.occasion} ${item.condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (selectedSort === 'price-asc') {
        return getEffectivePrice(a, selectedMode) - getEffectivePrice(b, selectedMode);
      }
      if (selectedSort === 'price-desc') {
        return getEffectivePrice(b, selectedMode) - getEffectivePrice(a, selectedMode);
      }
      if (selectedSort === 'newest') {
        const aTime = a.createdAtMs ?? 0;
        const bTime = b.createdAtMs ?? 0;
        if (aTime !== bTime) return bTime - aTime;
        return b.id.localeCompare(a.id);
      }
      return 0;
    });
  }, [
    occasionScopedItems,
    selectedOccasion,
    selectedFormalsCategory,
    selectedTravelCategory,
    selectedPartyCategory,
    selectedPhotoshootCategory,
    selectedFitnessCategory,
    selectedSort,
    selectedMode,
    selectedPriceRange,
    selectedLocation,
    selectedCondition,
    searchQuery,
  ]);

  const navigateTo = (route: ActiveRoute) => {
    setActiveRoute(route);
    if (route === 'occasions') {
      setTimeout(() => {
        document.getElementById('occasions-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectOccasion = (occasion: Occasion | 'All') => {
    setSelectedOccasion(occasion);
    setSelectedFormalsCategory('all');
    setSelectedTravelCategory('all');
    setSelectedPartyCategory('all');
    setSelectedPhotoshootCategory('all');
    setSelectedFitnessCategory('all');
    setSelectedLocation('all');
    setSelectedCondition('all');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F2120]">
      <Navbar activeRoute={activeRoute} onNavigate={navigateTo} />

      <main className="flex-1">
        {(activeRoute === 'home' || activeRoute === 'occasions') && (
          <>
            {activeRoute === 'home' && (
              <HeroSection
                onExploreOccasions={() => navigateTo('occasions')}
                onListItem={() => navigateTo('list')}
              />
            )}

            <OccasionSelector
              selectedOccasion={selectedOccasion}
              onSelectOccasion={handleSelectOccasion}
              occasions={occasions}
            />

            <CatalogSection
              items={filteredItems}
              selectedOccasion={selectedOccasion}
              selectedFormalsCategory={selectedFormalsCategory}
              onSelectFormalsCategory={setSelectedFormalsCategory}
              selectedTravelCategory={selectedTravelCategory}
              onSelectTravelCategory={setSelectedTravelCategory}
              selectedPartyCategory={selectedPartyCategory}
              onSelectPartyCategory={setSelectedPartyCategory}
              selectedPhotoshootCategory={selectedPhotoshootCategory}
              onSelectPhotoshootCategory={setSelectedPhotoshootCategory}
              selectedFitnessCategory={selectedFitnessCategory}
              onSelectFitnessCategory={setSelectedFitnessCategory}
              selectedSort={selectedSort}
              onSelectSort={setSelectedSort}
              selectedMode={selectedMode}
              onSelectMode={setSelectedMode}
              selectedPriceRange={selectedPriceRange}
              onSelectPriceRange={setSelectedPriceRange}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
              availableLocations={availableLocations}
              selectedCondition={selectedCondition}
              onSelectCondition={setSelectedCondition}
              availableConditions={availableConditions}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onResetFilters={() => {
                setSelectedOccasion('All');
                setSelectedFormalsCategory('all');
                setSelectedTravelCategory('all');
                setSelectedPartyCategory('all');
                setSelectedPhotoshootCategory('all');
                setSelectedFitnessCategory('all');
                setSelectedSort('featured');
                setSelectedMode('all');
                setSelectedPriceRange('all');
                setSelectedLocation('all');
                setSelectedCondition('all');
                setSearchQuery('');
              }}
              onSelectItem={setActiveItem}
              loading={catalogLoading}
              error={catalogError}
            />

            <HowItWorksSection onListItem={() => navigateTo('list')} />
          </>
        )}

        {activeRoute === 'list' && (
          <ListItemView onPublished={() => navigateTo('dashboard')} />
        )}

        {activeRoute === 'dashboard' && (
          <DashboardView onNavigateToList={() => navigateTo('list')} />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onSelectOccasion={(occ) => handleSelectOccasion(occ)}
      />

      {activeItem && (
        <ProductDetailModal
          item={activeItem}
          onClose={() => setActiveItem(null)}
          onGoToDashboard={() => navigateTo('dashboard')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <MarketplaceProvider>
          <MarketplaceShell />
        </MarketplaceProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
