// Phase 0 Security Test Specification for JUST ONCE Firestore Rules
// Verifies that all 12 adversarial payloads ("Dirty Dozen") are rejected with PERMISSION_DENIED.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Shadow Field Injection on Listing', path: '/listings/item1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Identity Spoofing on Listing', path: '/listings/item2', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified Email Write', path: '/listings/item3', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'ID Poisoning', path: '/listings/bad$id', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Oversized Description', path: '/listings/item4', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'PII Blanket Read', path: '/users/userA/private/info', operation: 'get', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Orphaned Community Request', path: '/requests/req1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Requester Self-Approval', path: '/requests/req1', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Terminal State Re-opening', path: '/requests/req1', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Client-Forged Timestamp', path: '/listings/item5', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Paused Listing Scraping', path: '/listings', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Owner Field Hijack on Update', path: '/listings/item1', operation: 'update', expected: 'PERMISSION_DENIED' },
] as const;
