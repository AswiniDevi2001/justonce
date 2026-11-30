import { type User } from 'firebase/auth';
import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { MarketplaceItem, VALIDATION_LIMITS } from '../types/marketplace';
import { clampNumber, sanitizeText } from './formatters';

const REMOVED_LISTING_IDS = [
  'curated_party_out_sequin_dress',
  'curated_party_out_metallic_maxi',
  'curated_party_out_mini_dress',
];

/**
 * Idempotently persists curated Wedding (`curated_wed_*`), Formals (`curated_formal_*`),
 * Travel (`curated_travel_*`), and Party (`curated_party_*`) expansion items into Cloud Firestore `/listings`,
 * deletes deprecated listings owned by `user`, and refreshes image/occasion if owned by `user`.
 */
export async function syncWeddingCatalogToFirestore(
  curatedItems: MarketplaceItem[],
  existingFirestoreById: Map<string, MarketplaceItem>,
  user: User
): Promise<number> {
  if (!user || !user.emailVerified) {
    return 0;
  }

  const seedItems = curatedItems.filter(
    (item) =>
      (item.occasion === 'Wedding' && item.id.startsWith('curated_wed_')) ||
      (item.occasion === 'Formals' && item.id.startsWith('curated_formal_')) ||
      (item.occasion === 'Travel' && item.id.startsWith('curated_travel_')) ||
      (item.occasion === 'Party' && item.id.startsWith('curated_party_')) ||
      (item.occasion === 'Photoshoot & Content Creation' &&
        (item.id.startsWith('curated_photo_') || item.id.startsWith('curated_photoshoot_'))) ||
      (item.occasion === 'Fitness & Sports' && item.id.startsWith('curated_fit_'))
  );

  const toCreate: MarketplaceItem[] = [];
  const toUpdate: MarketplaceItem[] = [];
  const toDelete: string[] = [];

  for (const removedId of REMOVED_LISTING_IDS) {
    const existing = existingFirestoreById.get(removedId);
    if (existing && existing.ownerId === user.uid) {
      toDelete.push(removedId);
    }
  }

  for (const item of seedItems) {
    const existing = existingFirestoreById.get(item.id);
    if (!existing) {
      toCreate.push(item);
    } else if (
      existing.ownerId === user.uid &&
      (existing.imageUrl !== item.imageUrl || existing.occasion !== item.occasion)
    ) {
      toUpdate.push(item);
    }
  }

  if (toCreate.length === 0 && toUpdate.length === 0 && toDelete.length === 0) {
    return 0;
  }

  const listingsCol = collection(db, 'listings');
  const operations: Array<
    | { kind: 'create' | 'update'; item: MarketplaceItem }
    | { kind: 'delete'; id: string }
  > = [
    ...toCreate.map((item) => ({ kind: 'create' as const, item })),
    ...toUpdate.map((item) => ({ kind: 'update' as const, item })),
    ...toDelete.map((id) => ({ kind: 'delete' as const, id })),
  ];

  const chunkSize = 400;
  let written = 0;

  for (let i = 0; i < operations.length; i += chunkSize) {
    const chunk = operations.slice(i, i + chunkSize);
    const batch = writeBatch(db);

    for (const op of chunk) {
      if (op.kind === 'delete') {
        batch.delete(doc(listingsCol, op.id));
        continue;
      }

      const ref = doc(listingsCol, op.item.id);
      const safeImageUrl = op.item.imageUrl.trim().slice(0, VALIDATION_LIMITS.imageUrl.max);

      if (op.kind === 'create') {
        batch.set(ref, {
          ownerId: user.uid,
          ownerName: 'JUST ONCE Atelier',
          ownerCity: sanitizeText(op.item.ownerCity || 'New Delhi', VALIDATION_LIMITS.city.max),
          title: sanitizeText(op.item.title, VALIDATION_LIMITS.title.max),
          occasion: op.item.occasion,
          description: sanitizeText(op.item.description, VALIDATION_LIMITS.description.max),
          imageUrl: safeImageUrl,
          modes: op.item.modes.slice(0, 4),
          rentPricePerDay: clampNumber(op.item.rentPricePerDay, 0, VALIDATION_LIMITS.maxRentPerDay),
          borrowDeposit: clampNumber(op.item.borrowDeposit, 0, VALIDATION_LIMITS.maxDeposit),
          secondhandPrice: clampNumber(op.item.secondhandPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
          newPrice: clampNumber(op.item.newPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
          retailPrice: clampNumber(op.item.retailPrice, 0, VALIDATION_LIMITS.maxPurchasePrice),
          condition: op.item.condition,
          availabilityStatus: 'available',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(ref, {
          imageUrl: safeImageUrl,
          occasion: op.item.occasion,
          updatedAt: serverTimestamp(),
        });
      }
    }

    try {
      await batch.commit();
      written += chunk.length;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'listings');
    }
  }

  return written;
}
