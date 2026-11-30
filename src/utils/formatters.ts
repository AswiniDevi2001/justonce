import { VALIDATION_LIMITS } from '../types/marketplace';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > VALIDATION_LIMITS.imageUrl.max) return false;
  return trimmed.startsWith('/src/assets/') || trimmed.startsWith('https://');
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function addDaysISO(baseISO: string, days: number): string {
  const date = new Date(baseISO);
  if (Number.isNaN(date.getTime())) {
    return getTodayISO();
  }
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}
