import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  CONDITIONS,
  FULFILMENT_MODES,
  FulfilmentMode,
  ItemCondition,
  MODE_LABELS,
  OCCASIONS,
  Occasion,
  VALIDATION_LIMITS,
} from '../types/marketplace';
import { formatINR } from '../utils/formatters';

const STUDIO_ARTWORK_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Red Banarasi Saree', url: '/src/assets/images/wedding_red_banarasi_saree_1796022415904.jpg' },
  { label: 'Haldi Yellow Sharara', url: '/src/assets/images/wedding_haldi_yellow_sharara_1796022416113.jpg' },
  { label: 'Bandhani Ethnic Anarkali', url: '/src/assets/images/wedding_colorful_anarkali_1796022418031.jpg' },
  { label: 'Temple Gold Jewellery', url: '/src/assets/images/wedding_temple_jewellery_1796022417576.jpg' },
  { label: 'Polki Maang Tikka & Nath', url: '/src/assets/images/wedding_polki_maang_tikka_1796022417747.jpg' },
  { label: 'Meenakari Bangles & Haathphool', url: '/src/assets/images/wedding_meenakari_bangles_1796022418128.jpg' },
  { label: 'Bridal Lehenga', url: '/src/assets/images/indian_bridal_lehenga_1795963660078.jpg' },
  { label: 'Kanjeevaram Saree', url: '/src/assets/images/indian_kanjeevaram_saree_1795963660390.jpg' },
  { label: 'Chanderi Sherwani', url: '/src/assets/images/indian_sherwani_mojri_1795963660920.jpg' },
  { label: 'Kundan Jewellery', url: '/src/assets/images/indian_kundan_jewellery_1795963661277.jpg' },
  { label: 'Pre-Draped Ruffle Saree', url: '/src/assets/images/wed_item_sage_predraped_saree.jpg' },
  { label: 'Jodhpuri Suit', url: '/src/assets/images/wed_item_navy_jodhpuri_suit.jpg' },
  { label: 'Crimson Potli Bag', url: '/src/assets/images/wed_item_crimson_potli.jpg' },
  { label: 'Kundan Kamarbandh', url: '/src/assets/images/wed_item_kundan_kamarbandh.jpg' },
  { label: 'Groom Safa Turban', url: '/src/assets/images/wed_item_banarasi_safa.jpg' },
  { label: 'Kiran Bridal Veil', url: '/src/assets/images/wed_item_kiran_veil.jpg' },
  { label: 'Black Formal Blazer', url: '/src/assets/images/formal_item_m_black_blazer.jpg' },
  { label: 'Navy Blue Blazer', url: '/src/assets/images/formal_item_m_navy_blazer.jpg' },
  { label: 'Business Formal Suit', url: '/src/assets/images/formal_item_m_navy_twopiece_suit.jpg' },
  { label: 'Women Formal Blazer', url: '/src/assets/images/formal_item_w_camel_blazer.jpg' },
  { label: 'Leather Oxford Shoes', url: '/src/assets/images/formal_item_fw_black_oxfords.jpg' },
  { label: 'Executive Briefcase', url: '/src/assets/images/formal_item_acc_chestnut_briefcase.jpg' },
  { label: 'Cabin Trolley Suitcase', url: '/src/assets/images/travel_item_cabin_trolley.jpg' },
  { label: 'Chumbak Travel Organizers', url: '/src/assets/images/travel_chumbak_organizer_1796023664754.jpg' },
  { label: 'Linen Resort Shirt', url: '/src/assets/images/travel_item_rare_rabbit_linen.jpg' },
  { label: 'Winter Puffer Jacket', url: '/src/assets/images/travel_item_win_puffer_jacket.jpg' },
  { label: 'Dome Camping Tent', url: '/src/assets/images/travel_item_adv_camping_tent.jpg' },
  { label: 'Black Bodycon Dress', url: '/src/assets/images/party_cat_black_bodycon.jpg' },
  { label: 'Champagne Satin Dress', url: '/src/assets/images/party_cat_satin_dress.jpg' },
  { label: 'Theater Leather Boots', url: '/src/assets/images/party_cat_theater_boots.jpg' },
  { label: 'Mango Black Heels', url: '/src/assets/images/party_cat_mango_heels.jpg' },
  { label: 'Van Heusen Sling Bag', url: '/src/assets/images/party_cat_van_heusen_sling.jpg' },
  { label: 'Birthday Balloons & Backdrop', url: '/src/assets/images/party_cat_birthday_backdrop.jpg' },
  { label: 'Bride-to-Be Crown & Sash', url: '/src/assets/images/party_cat_bride_crown_sash.jpg' },
  { label: 'Karaoke Speaker & Mics', url: '/src/assets/images/party_cat_karaoke_speaker.jpg' },
  { label: 'Wine Glasses & Decanter', url: '/src/assets/images/party_cat_wine_glasses.jpg' },
  { label: 'Diwali Brass Decor', url: '/src/assets/images/party_cat_diwali_decor.jpg' },
  { label: 'Polaroid Instant Camera', url: '/src/assets/images/photo_cat_polaroid_camera.jpg' },
  { label: 'Camera Tripod', url: '/src/assets/images/photo_cat_camera_tripod.jpg' },
  { label: 'Studio Ring Light', url: '/src/assets/images/photo_cat_ring_light.jpg' },
  { label: 'Mirrorless Camera', url: '/src/assets/images/product_photoshoot_camera_1795856705024.jpg' },
  { label: '4K Camera Drone', url: '/src/assets/images/photo_cat_camera_drone.jpg' },
  { label: 'Adjustable Dumbbells', url: '/src/assets/images/fit_cat_adjustable_dumbbells.jpg' },
  { label: 'Spin Exercise Bike', url: '/src/assets/images/fit_cat_exercise_bike.jpg' },
  { label: 'Road Bicycle', url: '/src/assets/images/fit_cat_road_bicycle.jpg' },
  { label: 'Cricket Willow Bat', url: '/src/assets/images/fit_cat_cricket_bat.jpg' },
  { label: 'Natural Yoga Mat', url: '/src/assets/images/fit_cat_yoga_mat.jpg' },
  { label: 'GPS Sports Watch', url: '/src/assets/images/fit_cat_gps_smartwatch.jpg' },
];

export function ListItemView({
  onPublished,
}: {
  onPublished: () => void;
}) {
  const { user, publicProfile, signingIn, signInWithGoogle } = useAuth();
  const { publishListing } = useMarketplace();

  const [title, setTitle] = useState('');
  const [occasion, setOccasion] = useState<Occasion>('Wedding');
  const [condition, setCondition] = useState<ItemCondition>('Like New');
  const [ownerCity, setOwnerCity] = useState(publicProfile?.city || 'Bengaluru');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_ARTWORK_PRESETS[0].url);
  const [modes, setModes] = useState<FulfilmentMode[]>(['rent', 'borrow']);
  const [rentPricePerDay, setRentPricePerDay] = useState<number>(600);
  const [borrowDeposit, setBorrowDeposit] = useState<number>(2500);
  const [secondhandPrice, setSecondhandPrice] = useState<number>(4500);
  const [newPrice, setNewPrice] = useState<number>(9500);
  const [retailPrice, setRetailPrice] = useState<number>(11000);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const toggleMode = (mode: FulfilmentMode) => {
    setModes((prev) =>
      prev.includes(mode)
        ? prev.length > 1
          ? prev.filter((m) => m !== mode)
          : prev
        : [...prev, mode]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      const signed = await signInWithGoogle();
      if (!signed) return;
    }

    setSubmitting(true);
    try {
      const id = await publishListing({
        title,
        occasion,
        description,
        imageUrl,
        ownerCity,
        modes,
        rentPricePerDay: modes.includes('rent') ? rentPricePerDay : 0,
        borrowDeposit: modes.includes('borrow') || modes.includes('rent') ? borrowDeposit : 0,
        secondhandPrice: modes.includes('secondhand') ? secondhandPrice : 0,
        newPrice: modes.includes('new') ? newPrice : 0,
        retailPrice,
        condition,
      });
      setPublishedId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (publishedId) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-16">
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-8 sm:p-10 space-y-5">
          <CheckCircle2 className="w-10 h-10 text-[#5F7464]" />
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#5F7464] font-medium">
              Live on JUST ONCE
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F2120]">
              Your item is now available to the community
            </h1>
            <p className="text-sm text-[#5C605B] leading-relaxed">
              Listing <span className="font-medium text-[#1F2120]">{title}</span> is stored in Cloud
              Firestore and visible under {occasion}. You can pause, update, or remove it anytime
              from your Dashboard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onPublished}
              className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors cursor-pointer"
            >
              Manage in Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setPublishedId(null);
                setTitle('');
                setDescription('');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-[#1F2120] text-sm font-medium hover:bg-[#EAE1D3] transition-colors cursor-pointer"
            >
              List another item
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-6 py-12 lg:py-16">
      <div className="space-y-3 mb-10">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5F7464]">
          Put Idle Things to Work
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1F2120] [text-wrap:balance]">
          List something you only use occasionally
        </h1>
        <p className="text-base text-[#5C605B] max-w-2xl leading-relaxed">
          From wedding attire worn once to tailored blazers, travel luggage, creator studio gear, and
          fitness &amp; sports equipment—share them safely with verified members in your city.
        </p>
      </div>

      {!user && (
        <div className="mb-8 p-6 rounded-2xl bg-[#F2ECE1] border border-[#E5DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#1F2120]">Sign in to publish your listing</p>
            <p className="text-xs text-[#5C605B]">
              Firebase Authentication ties your listings and incoming requests securely to your account.
            </p>
          </div>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {signingIn ? 'Signing in...' : 'Continue with Google'}
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6 sm:p-10 space-y-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="sm:col-span-2">
            <label htmlFor="listing-title" className="block text-xs font-medium text-[#5C605B] mb-2">
              Product title
            </label>
            <input
              id="listing-title"
              type="text"
              required
              minLength={VALIDATION_LIMITS.title.min}
              maxLength={VALIDATION_LIMITS.title.max}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., Ivory Raw Silk Sherwani with Stole (Size M)"
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            />
          </div>

          <div>
            <label htmlFor="listing-occasion" className="block text-xs font-medium text-[#5C605B] mb-2">
              Primary occasion
            </label>
            <select
              id="listing-occasion"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as Occasion)}
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            >
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="listing-condition" className="block text-xs font-medium text-[#5C605B] mb-2">
              Item condition
            </label>
            <select
              id="listing-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as ItemCondition)}
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="listing-city" className="block text-xs font-medium text-[#5C605B] mb-2">
              City for pickup / handover
            </label>
            <input
              id="listing-city"
              type="text"
              required
              minLength={VALIDATION_LIMITS.city.min}
              maxLength={VALIDATION_LIMITS.city.max}
              value={ownerCity}
              onChange={(e) => setOwnerCity(e.target.value)}
              placeholder="Bengaluru"
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            />
          </div>

          <div>
            <label htmlFor="listing-retail" className="block text-xs font-medium text-[#5C605B] mb-2">
              Original retail price (₹)
            </label>
            <input
              id="listing-retail"
              type="number"
              min={0}
              max={VALIDATION_LIMITS.maxPurchasePrice}
              value={retailPrice}
              onChange={(e) => setRetailPrice(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] tabular-nums focus:outline-none focus:border-[#5F7464]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="listing-description" className="block text-xs font-medium text-[#5C605B] mb-2">
              Description, fit & care notes
            </label>
            <textarea
              id="listing-description"
              rows={3}
              required
              minLength={VALIDATION_LIMITS.description.min}
              maxLength={VALIDATION_LIMITS.description.max}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe sizing, included accessories, dry-cleaning expectations, or pickup flexibility."
              className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label htmlFor="listing-image-preset" className="block text-xs font-medium text-[#5C605B]">
              Product imagery (select a studio preset or paste an https:// image URL)
            </label>
            <div className="flex flex-wrap gap-2 pb-1">
              {STUDIO_ARTWORK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    imageUrl === preset.url
                      ? 'bg-[#5F7464] text-[#FAF7F2]'
                      : 'bg-[#FAF7F2] border border-[#E5DDD0] text-[#5C605B] hover:text-[#1F2120]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              id="listing-image-preset"
              type="text"
              maxLength={VALIDATION_LIMITS.imageUrl.max}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://... (optional)"
              className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
            />
          </div>
        </div>

        {/* Access Modes & Pricing */}
        <div className="pt-6 border-t border-[#E0D6C6] space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C605B]">
              How can people access this item?
            </p>
            <div className="flex flex-wrap gap-2.5 mt-3">
              {FULFILMENT_MODES.map((mode) => {
                const selected = modes.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => toggleMode(mode)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1F2120] text-[#FAF7F2]'
                        : 'bg-[#FAF7F2] border border-[#E5DDD0] text-[#5C605B] hover:text-[#1F2120]'
                    }`}
                  >
                    {MODE_LABELS[mode]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {modes.includes('rent') && (
              <div>
                <label htmlFor="price-rent" className="block text-xs text-[#5C605B] mb-1.5">
                  Rent per day (₹)
                </label>
                <input
                  id="price-rent"
                  type="number"
                  min={0}
                  max={VALIDATION_LIMITS.maxRentPerDay}
                  value={rentPricePerDay}
                  onChange={(e) => setRentPricePerDay(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm tabular-nums"
                />
              </div>
            )}

            {(modes.includes('borrow') || modes.includes('rent')) && (
              <div>
                <label htmlFor="price-deposit" className="block text-xs text-[#5C605B] mb-1.5">
                  Refundable deposit (₹)
                </label>
                <input
                  id="price-deposit"
                  type="number"
                  min={0}
                  max={VALIDATION_LIMITS.maxDeposit}
                  value={borrowDeposit}
                  onChange={(e) => setBorrowDeposit(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm tabular-nums"
                />
              </div>
            )}

            {modes.includes('secondhand') && (
              <div>
                <label htmlFor="price-secondhand" className="block text-xs text-[#5C605B] mb-1.5">
                  Second-hand price (₹)
                </label>
                <input
                  id="price-secondhand"
                  type="number"
                  min={0}
                  max={VALIDATION_LIMITS.maxPurchasePrice}
                  value={secondhandPrice}
                  onChange={(e) => setSecondhandPrice(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm tabular-nums"
                />
              </div>
            )}

            {modes.includes('new') && (
              <div>
                <label htmlFor="price-new" className="block text-xs text-[#5C605B] mb-1.5">
                  Buy new price (₹)
                </label>
                <input
                  id="price-new"
                  type="number"
                  min={0}
                  max={VALIDATION_LIMITS.maxPurchasePrice}
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm tabular-nums"
                />
              </div>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-[#8A3B2E] font-medium">{error}</p>}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#5C605B]">
            Estimated retail benchmark: <span className="tabular-nums">{formatINR(retailPrice)}</span>
          </p>
          <button
            type="submit"
            disabled={submitting || signingIn}
            className="px-6 py-3 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-sm font-medium hover:bg-[#4A5D4F] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Publishing to Firestore...' : 'Publish listing'}
          </button>
        </div>
      </form>
    </section>
  );
}
