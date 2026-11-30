import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AvailabilityStatus,
  FulfilmentMode,
  ItemCondition,
  MarketplaceItem,
  MarketplaceRequestRecord,
  Occasion,
  OccasionGuide,
  RequestStatus,
  VALIDATION_LIMITS,
} from '../types/marketplace';
import { clampNumber, isSafeImageUrl, sanitizeText } from '../utils/formatters';
import { syncWeddingCatalogToFirestore } from '../utils/seedWeddingCatalog';
import { useAuth } from './AuthContext';

export interface NewListingInput {
  title: string;
  occasion: Occasion;
  description: string;
  imageUrl: string;
  ownerCity: string;
  modes: FulfilmentMode[];
  rentPricePerDay: number;
  borrowDeposit: number;
  secondhandPrice: number;
  newPrice: number;
  retailPrice: number;
  condition: ItemCondition;
}

export interface NewRequestInput {
  item: MarketplaceItem;
  mode: FulfilmentMode;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalAmount: number;
  depositAmount: number;
  note: string;
}

interface MarketplaceContextValue {
  occasions: OccasionGuide[];
  curatedItems: MarketplaceItem[];
  communityItems: MarketplaceItem[];
  allVisibleItems: MarketplaceItem[];
  myListings: MarketplaceItem[];
  incomingRequests: MarketplaceRequestRecord[];
  outgoingRequests: MarketplaceRequestRecord[];
  catalogLoading: boolean;
  catalogError: string | null;
  publishListing: (input: NewListingInput) => Promise<string>;
  toggleListingAvailability: (listingId: string, nextStatus: AvailabilityStatus) => Promise<void>;
  removeListing: (listingId: string) => Promise<void>;
  submitRequest: (input: NewRequestInput) => Promise<string>;
  updateRequestStatus: (requestId: string, nextStatus: RequestStatus) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function normalizeOccasion(raw: unknown): Occasion {
  const val = String(raw || 'Wedding');
  if (val === 'Interview') return 'Formals';
  if (val === 'Photoshoot') return 'Photoshoot & Content Creation';
  return val as Occasion;
}

function mapListingDoc(snap: QueryDocumentSnapshot<DocumentData>): MarketplaceItem {
  const d = snap.data();
  const ts = d.createdAt as { toMillis?: () => number } | undefined;
  return {
    id: snap.id,
    source: 'community',
    ownerId: String(d.ownerId || ''),
    ownerName: String(d.ownerName || 'Community Member'),
    ownerCity: String(d.ownerCity || 'Bengaluru'),
    title: String(d.title || 'Untitled Item'),
    occasion: normalizeOccasion(d.occasion),
    description: String(d.description || ''),
    imageUrl: String(d.imageUrl || ''),
    modes: Array.isArray(d.modes) ? (d.modes as FulfilmentMode[]) : ['rent'],
    rentPricePerDay: Number(d.rentPricePerDay || 0),
    borrowDeposit: Number(d.borrowDeposit || 0),
    secondhandPrice: Number(d.secondhandPrice || 0),
    newPrice: Number(d.newPrice || 0),
    retailPrice: Number(d.retailPrice || 0),
    condition: (d.condition as ItemCondition) || 'Like New',
    availabilityStatus: (d.availabilityStatus as AvailabilityStatus) || 'available',
    createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : undefined,
  };
}

function mapRequestDoc(snap: QueryDocumentSnapshot<DocumentData>): MarketplaceRequestRecord {
  const d = snap.data();
  const ts = d.createdAt as { toMillis?: () => number } | undefined;
  return {
    id: snap.id,
    listingId: String(d.listingId || ''),
    listingSource: d.listingSource === 'community' ? 'community' : 'curated',
    listingTitle: String(d.listingTitle || ''),
    occasion: normalizeOccasion(d.occasion),
    ownerId: String(d.ownerId || ''),
    ownerName: String(d.ownerName || ''),
    requesterId: String(d.requesterId || ''),
    requesterName: String(d.requesterName || ''),
    mode: d.mode as FulfilmentMode,
    startDate: String(d.startDate || ''),
    endDate: String(d.endDate || ''),
    durationDays: Number(d.durationDays || 1),
    totalAmount: Number(d.totalAmount || 0),
    depositAmount: Number(d.depositAmount || 0),
    note: String(d.note || ''),
    status: (d.status as RequestStatus) || 'pending',
    createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
  };
}

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, publicProfile } = useAuth();
  const [occasions, setOccasions] = useState<OccasionGuide[]>([]);
  const [curatedItems, setCuratedItems] = useState<MarketplaceItem[]>([]);
  const [communityItems, setCommunityItems] = useState<MarketplaceItem[]>([]);
  const [myListings, setMyListings] = useState<MarketplaceItem[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<MarketplaceRequestRecord[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<MarketplaceRequestRecord[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [communityLoaded, setCommunityLoaded] = useState(false);
  const weddingSyncAttemptedRef = useRef(false);

  // Load curated occasions and studio catalog from Node.js backend
  useEffect(() => {
    let active = true;
    async function loadBackendCatalog() {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const [occRes, catRes] = await Promise.all([
          fetch('/api/occasions'),
          fetch('/api/catalog'),
        ]);
        if (!occRes.ok || !catRes.ok) {
          throw new Error('Failed to load marketplace catalog from server.');
        }
        const occData = (await occRes.json()) as { occasions: OccasionGuide[] };
        const catData = (await catRes.json()) as { items: MarketplaceItem[] };
        if (!active) return;
        setOccasions(occData.occasions || []);
        setCuratedItems(catData.items || []);
      } catch (err) {
        if (!active) return;
        setCatalogError(err instanceof Error ? err.message : 'Unable to load catalog.');
      } finally {
        if (active) setCatalogLoading(false);
      }
    }
    void loadBackendCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Real-time public available community listings from Cloud Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'listings'),
      where('availabilityStatus', '==', 'available')
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setCommunityItems(snapshot.docs.map(mapListingDoc));
        setCommunityLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'listings');
      }
    );
    return () => unsubscribe();
  }, []);

  // Automatically persist curated wedding expansion items into Cloud Firestore
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !user.emailVerified ||
      !communityLoaded ||
      curatedItems.length === 0 ||
      weddingSyncAttemptedRef.current
    ) {
      return;
    }

    weddingSyncAttemptedRef.current = true;
    const existingById = new Map(communityItems.map((item) => [item.id, item]));
    void syncWeddingCatalogToFirestore(curatedItems, existingById, user).catch((err) => {
      console.error('Wedding catalog Firestore sync skipped:', err);
    });
  }, [authReady, user, communityLoaded, curatedItems, communityItems]);

  // User-scoped real-time listings & requests (only when authenticated)
  useEffect(() => {
    if (!authReady || !user) {
      setMyListings([]);
      setIncomingRequests([]);
      setOutgoingRequests([]);
      return;
    }

    const myListingsQuery = query(
      collection(db, 'listings'),
      where('ownerId', '==', user.uid)
    );
    const unsubListings = onSnapshot(
      myListingsQuery,
      (snap) => {
        setMyListings(
          snap.docs
            .filter(
              (d) =>
                !d.id.startsWith('curated_wed_') &&
                !d.id.startsWith('curated_formal_') &&
                !d.id.startsWith('curated_travel_') &&
                !d.id.startsWith('curated_party_') &&
                !d.id.startsWith('curated_photo_') &&
                !d.id.startsWith('curated_photoshoot_') &&
                !d.id.startsWith('curated_fit_')
            )
            .map(mapListingDoc)
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'listings');
      }
    );

    const incomingQuery = query(
      collection(db, 'requests'),
      where('ownerId', '==', user.uid)
    );
    const unsubIncoming = onSnapshot(
      incomingQuery,
      (snap) => {
        const rows = snap.docs.map(mapRequestDoc).sort((a, b) => b.createdAtMs - a.createdAtMs);
        setIncomingRequests(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'requests');
      }
    );

    const outgoingQuery = query(
      collection(db, 'requests'),
      where('requesterId', '==', user.uid)
    );
    const unsubOutgoing = onSnapshot(
      outgoingQuery,
      (snap) => {
        const rows = snap.docs.map(mapRequestDoc).sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOutgoingRequests(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'requests');
      }
    );

    return () => {
      unsubListings();
      unsubIncoming();
      unsubOutgoing();
    };
  }, [authReady, user]);

  const allVisibleItems = useMemo(() => {
    const removedIds = new Set([
      'curated_party_out_sequin_dress',
      'curated_party_out_metallic_maxi',
      'curated_party_out_mini_dress',
    ]);
    const curatedById = new Map(curatedItems.map((item) => [item.id, item]));
    const seenIds = new Set<string>();
    const seenTitles = new Set<string>();
    const merged: MarketplaceItem[] = [];

    for (const rawItem of [...communityItems, ...curatedItems]) {
      if (removedIds.has(rawItem.id)) {
        continue;
      }
      const canonical =
        rawItem.id.startsWith('curated_wed_') ||
        rawItem.id.startsWith('curated_formal_') ||
        rawItem.id.startsWith('curated_travel_') ||
        rawItem.id.startsWith('curated_party_') ||
        rawItem.id.startsWith('curated_photo_') ||
        rawItem.id.startsWith('curated_photoshoot_') ||
        rawItem.id.startsWith('curated_fit_')
          ? curatedById.get(rawItem.id)
          : undefined;
      const item =
        canonical && canonical.imageUrl && canonical.imageUrl !== rawItem.imageUrl
          ? { ...rawItem, imageUrl: canonical.imageUrl, occasion: canonical.occasion }
          : rawItem;

      const normTitle = item.title.trim().toLowerCase();
      if (seenIds.has(item.id) || seenTitles.has(normTitle)) {
        continue;
      }
      seenIds.add(item.id);
      seenTitles.add(normTitle);
      merged.push(item);
    }

    return merged;
  }, [communityItems, curatedItems]);

  const publishListing = async (input: NewListingInput): Promise<string> => {
    if (!user) throw new Error('Please sign in with Google before publishing a listing.');

    const title = sanitizeText(input.title, VALIDATION_LIMITS.title.max);
    if (title.length < VALIDATION_LIMITS.title.min) {
      throw new Error('Title must be at least 3 characters.');
    }

    const description = sanitizeText(input.description, VALIDATION_LIMITS.description.max);
    if (description.length < VALIDATION_LIMITS.description.min) {
      throw new Error('Description must be at least 10 characters.');
    }

    const ownerCity = sanitizeText(
      input.ownerCity || publicProfile?.city || 'Bengaluru',
      VALIDATION_LIMITS.city.max
    );
    if (ownerCity.length < VALIDATION_LIMITS.city.min) {
      throw new Error('Please specify your city (at least 2 characters).');
    }

    const imageUrl = input.imageUrl.trim();
    if (!isSafeImageUrl(imageUrl)) {
      throw new Error('Image URL must be an https:// link or curated studio asset.');
    }

    const uniqueModes = Array.from(new Set(input.modes)).slice(0, 4);
    if (uniqueModes.length === 0) {
      throw new Error('Select at least one fulfilment mode.');
    }

    const payload = {
      ownerId: user.uid,
      ownerName: sanitizeText(
        publicProfile?.displayName || user.displayName || 'Community Member',
        VALIDATION_LIMITS.displayName.max
      ),
      ownerCity,
      title,
      occasion: input.occasion,
      description,
      imageUrl,
      modes: uniqueModes,
      rentPricePerDay: clampNumber(input.rentPricePerDay, 0, VALIDATION_LIMITS.maxRentPerDay),
      borrowDeposit: clampNumber(input.borrowDeposit, 0, VALIDATION_LIMITS.maxDeposit),
      secondhandPrice: clampNumber(input.secondhandPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
      newPrice: clampNumber(input.newPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
      retailPrice: clampNumber(input.retailPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
      condition: input.condition,
      availabilityStatus: 'available' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'listings'), payload);
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'listings');
    }
  };

  const toggleListingAvailability = async (
    listingId: string,
    nextStatus: AvailabilityStatus
  ): Promise<void> => {
    if (!user) throw new Error('Sign in required.');
    const path = `listings/${listingId}`;
    try {
      await updateDoc(doc(db, 'listings', listingId), {
        availabilityStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const removeListing = async (listingId: string): Promise<void> => {
    if (!user) throw new Error('Sign in required.');
    const path = `listings/${listingId}`;
    try {
      await deleteDoc(doc(db, 'listings', listingId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const submitRequest = async (input: NewRequestInput): Promise<string> => {
    if (!user) throw new Error('Please sign in with Google to send a request.');

    const durationDays = clampNumber(input.durationDays, 1, VALIDATION_LIMITS.maxDays);
    const totalAmount = clampNumber(input.totalAmount, 0, VALIDATION_LIMITS.maxPurchasePrice);
    const depositAmount = clampNumber(input.depositAmount, 0, VALIDATION_LIMITS.maxDeposit);

    const payload = {
      listingId: input.item.id,
      listingSource: input.item.source,
      listingTitle: sanitizeText(input.item.title, VALIDATION_LIMITS.title.max),
      occasion: input.item.occasion,
      ownerId: input.item.ownerId,
      ownerName: sanitizeText(input.item.ownerName, VALIDATION_LIMITS.displayName.max),
      requesterId: user.uid,
      requesterName: sanitizeText(
        publicProfile?.displayName || user.displayName || 'Community Member',
        VALIDATION_LIMITS.displayName.max
      ),
      mode: input.mode,
      startDate: sanitizeText(input.startDate, 20),
      endDate: sanitizeText(input.endDate, 20),
      durationDays,
      totalAmount,
      depositAmount,
      note: sanitizeText(input.note, VALIDATION_LIMITS.note.max),
      status: 'pending' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'requests'), payload);
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'requests');
    }
  };

  const updateRequestStatus = async (
    requestId: string,
    nextStatus: RequestStatus
  ): Promise<void> => {
    if (!user) throw new Error('Sign in required.');
    const path = `requests/${requestId}`;
    try {
      await updateDoc(doc(db, 'requests', requestId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  return (
    <MarketplaceContext.Provider
      value={{
        occasions,
        curatedItems,
        communityItems,
        allVisibleItems,
        myListings,
        incomingRequests,
        outgoingRequests,
        catalogLoading,
        catalogError,
        publishListing,
        toggleListingAvailability,
        removeListing,
        submitRequest,
        updateRequestStatus,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
