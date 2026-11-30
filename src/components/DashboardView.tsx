import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { MODE_LABELS, RequestStatus, VALIDATION_LIMITS } from '../types/marketplace';
import { formatINR } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

type DashboardTab = 'listings' | 'incoming' | 'outgoing' | 'profile';

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending review',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  returned: 'Returned',
  completed: 'Completed',
};

export function DashboardView({ onNavigateToList }: { onNavigateToList: () => void }) {
  const {
    user,
    signingIn,
    signInWithGoogle,
    logout,
    publicProfile,
    privateProfile,
    saveUserProfile,
  } = useAuth();
  const {
    myListings,
    incomingRequests,
    outgoingRequests,
    toggleListingAvailability,
    removeListing,
    updateRequestStatus,
  } = useMarketplace();

  const [tab, setTab] = useState<DashboardTab>('listings');
  const [actionError, setActionError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [neighborhood, setNeighborhood] = useState('');

  useEffect(() => {
    setDisplayName(publicProfile?.displayName || user?.displayName || '');
    setCity(publicProfile?.city || 'Bengaluru');
    setPhone(privateProfile?.phone || '');
    setNeighborhood(privateProfile?.neighborhood || '');
  }, [publicProfile, privateProfile, user]);

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-20">
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-8 sm:p-12 text-center space-y-5">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5F7464]">
            Member Dashboard
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F2120]">
            Manage your listings, rentals & requests
          </h1>
          <p className="text-sm text-[#5C605B] max-w-md mx-auto leading-relaxed">
            Sign in with Google to view items you have listed, approve incoming requests, and
            track active borrows in real time.
          </p>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors cursor-pointer"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
        </div>
      </section>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setProfileSaved(false);
    try {
      await saveUserProfile({ displayName, city, phone, neighborhood });
      setProfileSaved(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-12 lg:py-16 space-y-10">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5DDD0]">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#5F7464]">
            Personal Studio
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#1F2120]">
            Welcome back, {publicProfile?.displayName || user.displayName || 'Member'}
          </h1>
          <p className="text-sm text-[#5C605B]">
            {publicProfile?.city || 'Bengaluru'} · {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onNavigateToList}
            className="px-4 py-2.5 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-sm font-medium hover:bg-[#4A5D4F] transition-colors cursor-pointer"
          >
            List new item
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="px-4 py-2.5 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-[#1F2120] text-sm font-medium hover:bg-[#EAE1D3] transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6">
          <p className="text-xs text-[#5C605B]">Active listings</p>
          <p className="font-editorial text-3xl font-semibold text-[#1F2120] tabular-nums mt-1">
            {myListings.length}
          </p>
        </div>
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6">
          <p className="text-xs text-[#5C605B]">Incoming requests</p>
          <p className="font-editorial text-3xl font-semibold text-[#1F2120] tabular-nums mt-1">
            {incomingRequests.length}
          </p>
        </div>
        <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6">
          <p className="text-xs text-[#5C605B]">My sent requests</p>
          <p className="font-editorial text-3xl font-semibold text-[#1F2120] tabular-nums mt-1">
            {outgoingRequests.length}
          </p>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5DDD0] pb-4">
        {(
          [
            { id: 'listings', label: `My Listings (${myListings.length})` },
            { id: 'incoming', label: `Incoming Requests (${incomingRequests.length})` },
            { id: 'outgoing', label: `My Requests (${outgoingRequests.length})` },
            { id: 'profile', label: 'Profile & Contact' },
          ] as Array<{ id: DashboardTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setActionError(null);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-[#1F2120] text-[#FAF7F2]'
                : 'bg-[#F2ECE1] text-[#5C605B] hover:text-[#1F2120]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-[#F2ECE1] border border-[#C8B9A6] text-sm text-[#8A3B2E]">
          {actionError}
        </div>
      )}

      {/* Tab 1: My Listings */}
      {tab === 'listings' && (
        <div className="space-y-4">
          {myListings.length === 0 ? (
            <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-4">
              <p className="font-editorial text-2xl font-semibold text-[#1F2120]">
                You haven&apos;t listed an item yet
              </p>
              <p className="text-sm text-[#5C605B] max-w-md mx-auto">
                Publish a blazer, camera lens, trolley bag, or festive outfit you rarely use and manage
                requests right here.
              </p>
              <button
                type="button"
                onClick={onNavigateToList}
                className="px-5 py-2.5 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-sm font-medium hover:bg-[#4A5D4F] transition-colors cursor-pointer"
              >
                Create first listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myListings.map((listing) => (
                <div
                  key={listing.id}
                  className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-5 flex flex-col sm:flex-row gap-5"
                >
                  <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE1D3] shrink-0">
                    <ProductVisual
                      imageUrl={listing.imageUrl}
                      title={listing.title}
                      occasion={listing.occasion}
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5C605B]">
                        {listing.occasion} · {listing.availabilityStatus === 'available' ? 'Visible' : 'Paused'} · {listing.ownerCity}
                      </p>
                      <h3 className="text-base font-semibold text-[#1F2120] mt-1">
                        {listing.title}
                      </h3>
                      <p className="text-xs text-[#5C605B] mt-1 tabular-nums">
                        {listing.rentPricePerDay > 0
                          ? `Rent ${formatINR(listing.rentPricePerDay)}/day`
                          : `Deposit ${formatINR(listing.borrowDeposit)}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await toggleListingAvailability(
                              listing.id,
                              listing.availabilityStatus === 'available' ? 'paused' : 'available'
                            );
                          } catch (err) {
                            setActionError(err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] hover:bg-[#EAE1D3] cursor-pointer"
                      >
                        {listing.availabilityStatus === 'available' ? 'Pause listing' : 'Make available'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await removeListing(listing.id);
                          } catch (err) {
                            setActionError(err instanceof Error ? err.message : 'Delete failed.');
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#8A3B2E] hover:bg-[#EAE1D3] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Incoming Requests */}
      {tab === 'incoming' && (
        <div className="space-y-4">
          {incomingRequests.length === 0 ? (
            <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-10 text-center text-sm text-[#5C605B]">
              No incoming requests for your listings yet.
            </div>
          ) : (
            incomingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#5C605B]">
                    {req.occasion} · {MODE_LABELS[req.mode]} · {STATUS_LABELS[req.status]}
                  </p>
                  <h3 className="text-base font-semibold text-[#1F2120]">{req.listingTitle}</h3>
                  <p className="text-xs text-[#5C605B] tabular-nums">
                    Requested by {req.requesterName} · {formatINR(req.totalAmount)}
                    {req.startDate ? ` · ${req.startDate} to ${req.endDate}` : ''}
                  </p>
                  {req.note && <p className="text-xs text-[#1F2120] pt-1">Note: {req.note}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void updateRequestStatus(req.id, 'accepted')}
                        className="px-4 py-2 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-xs font-medium hover:bg-[#4A5D4F] cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateRequestStatus(req.id, 'declined')}
                        className="px-4 py-2 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] hover:bg-[#EAE1D3] cursor-pointer"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => void updateRequestStatus(req.id, 'returned')}
                      className="px-4 py-2 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-xs font-medium hover:bg-[#323533] cursor-pointer"
                    >
                      Mark returned
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Outgoing Requests */}
      {tab === 'outgoing' && (
        <div className="space-y-4">
          {outgoingRequests.length === 0 ? (
            <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-10 text-center text-sm text-[#5C605B]">
              You haven&apos;t requested any items yet. Explore an occasion to rent or borrow your first piece.
            </div>
          ) : (
            outgoingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#5C605B]">
                    {req.occasion} · {MODE_LABELS[req.mode]} · {STATUS_LABELS[req.status]}
                  </p>
                  <h3 className="text-base font-semibold text-[#1F2120]">{req.listingTitle}</h3>
                  <p className="text-xs text-[#5C605B] tabular-nums">
                    From {req.ownerName} · {formatINR(req.totalAmount)}
                    {req.startDate ? ` · ${req.startDate} to ${req.endDate}` : ''}
                  </p>
                  {req.note && <p className="text-xs text-[#1F2120] pt-1">Note: {req.note}</p>}
                </div>

                {req.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    {req.listingSource === 'curated' && (
                      <button
                        type="button"
                        onClick={() => void updateRequestStatus(req.id, 'completed')}
                        className="px-4 py-2 rounded-lg bg-[#5F7464] text-[#FAF7F2] text-xs font-medium hover:bg-[#4A5D4F] cursor-pointer"
                      >
                        Mark completed
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void updateRequestStatus(req.id, 'cancelled')}
                      className="px-4 py-2 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-xs font-medium text-[#1F2120] hover:bg-[#EAE1D3] cursor-pointer"
                    >
                      Cancel request
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Profile & PII-Isolated Contact */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-[#F2ECE1] border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1F2120]">
              Profile & Handover Details
            </h2>
            <p className="text-xs text-[#5C605B] mt-1">
              Your phone number and neighborhood remain private and are stored in an isolated
              subcollection accessible only to your account.
            </p>
          </div>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-[#5C605B] mb-1.5">
              Display name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.displayName.max}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-city" className="block text-xs font-medium text-[#5C605B] mb-1.5">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                required
                minLength={VALIDATION_LIMITS.city.min}
                maxLength={VALIDATION_LIMITS.city.max}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-neighborhood" className="block text-xs font-medium text-[#5C605B] mb-1.5">
                Neighborhood (private)
              </label>
              <input
                id="prof-neighborhood"
                type="text"
                maxLength={VALIDATION_LIMITS.neighborhood.max}
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="E.g., Indiranagar"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-[#5C605B] mb-1.5">
              Phone (private)
            </label>
            <input
              id="prof-phone"
              type="tel"
              maxLength={VALIDATION_LIMITS.phone.max}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-sm"
            />
          </div>

          {profileSaved && (
            <p className="text-xs font-medium text-[#5F7464]">Profile updated in Cloud Firestore.</p>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors cursor-pointer"
          >
            Save changes
          </button>
        </form>
      )}
    </section>
  );
}
