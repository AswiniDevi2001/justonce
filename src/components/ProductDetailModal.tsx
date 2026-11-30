import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  FulfilmentMode,
  MODE_LABELS,
  MarketplaceItem,
  PricingEstimate,
  VALIDATION_LIMITS,
} from '../types/marketplace';
import { addDaysISO, formatINR, getTodayISO } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  item: MarketplaceItem;
  onClose: () => void;
  onGoToDashboard: () => void;
}

export function ProductDetailModal({
  item,
  onClose,
  onGoToDashboard,
}: ProductDetailModalProps) {
  const { user, signingIn, signInWithGoogle } = useAuth();
  const { submitRequest } = useMarketplace();

  const [selectedMode, setSelectedMode] = useState<FulfilmentMode>(item.modes[0] || 'rent');
  const [startDate, setStartDate] = useState<string>(getTodayISO());
  const [durationDays, setDurationDays] = useState<number>(3);
  const [note, setNote] = useState<string>('');
  const [estimate, setEstimate] = useState<PricingEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const isTimedMode = selectedMode === 'rent' || selectedMode === 'borrow';
  const endDate = addDaysISO(startDate, durationDays);

  useEffect(() => {
    let active = true;
    async function fetchEstimate() {
      setEstimating(true);
      try {
        const res = await fetch('/api/pricing/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: selectedMode,
            days: isTimedMode ? durationDays : 1,
            rentPricePerDay: item.rentPricePerDay,
            borrowDeposit: item.borrowDeposit,
            secondhandPrice: item.secondhandPrice,
            newPrice: item.newPrice,
            retailPrice: item.retailPrice,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as PricingEstimate;
          if (active) setEstimate(data);
        }
      } catch {
        // Fallback locally if needed
      } finally {
        if (active) setEstimating(false);
      }
    }
    void fetchEstimate();
    return () => {
      active = false;
    };
  }, [selectedMode, durationDays, isTimedMode, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }

    setSubmitting(true);
    try {
      const id = await submitRequest({
        item,
        mode: selectedMode,
        startDate: isTimedMode ? startDate : '',
        endDate: isTimedMode ? endDate : '',
        durationDays: isTimedMode ? durationDays : 1,
        totalAmount: estimate ? estimate.totalPayableNow : item.rentPricePerDay * durationDays,
        depositAmount: estimate ? estimate.depositAmount : 0,
        note,
      });
      setSubmittedId(id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F2120]/55 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-[#FAF7F2] border border-[#E5DDD0] rounded-2xl overflow-hidden shadow-xl my-auto max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-[#FAF7F2]/90 border border-[#E5DDD0] text-[#1F2120] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Gallery & Description */}
          <div className="lg:col-span-6 bg-[#F2ECE1] p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-[#E5DDD0]">
            <div className="space-y-5">
              <div
                className={`aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E0D6C6] ${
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
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C605B]">
                  <span className="font-medium text-[#5F7464]">{item.occasion}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.condition}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.ownerCity}</span>
                </div>

                <h2
                  id="product-modal-title"
                  className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F2120] leading-tight"
                >
                  {item.title}
                </h2>

                <p className="text-sm text-[#5C605B] leading-relaxed">{item.description}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E0D6C6] flex items-center justify-between text-xs text-[#5C605B]">
              <span>Listed by {item.ownerName}</span>
              <span>Status: Available now</span>
            </div>
          </div>

          {/* Right Contiguous Fulfilment & Request Module */}
          <div className="lg:col-span-6 p-6 sm:p-8">
            {submittedId ? (
              <div className="h-full flex flex-col justify-center space-y-5 py-8">
                <CheckCircle2 className="w-10 h-10 text-[#5F7464]" />
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#5F7464] font-medium">
                    Request Sent
                  </p>
                  <h3 className="font-editorial text-3xl font-semibold text-[#1F2120]">
                    Your {MODE_LABELS[selectedMode].toLowerCase()} request is logged
                  </h3>
                  <p className="text-sm text-[#5C605B] leading-relaxed">
                    Reference ID <span className="font-medium text-[#1F2120]">{submittedId.slice(0, 8)}</span>.
                    Track approval, pickup dates, or cancel anytime from your Dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToDashboard();
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-lg bg-[#F2ECE1] text-[#1F2120] text-sm font-medium hover:bg-[#EAE1D3] transition-colors cursor-pointer"
                  >
                    Continue browsing
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#5C605B] mb-3">
                    1. Choose how you want it
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {item.modes.map((mode) => {
                      const active = selectedMode === mode;
                      const priceTag =
                        mode === 'rent'
                          ? `${formatINR(item.rentPricePerDay)}/day`
                          : mode === 'borrow'
                          ? item.borrowDeposit > 0
                            ? `${formatINR(item.borrowDeposit)} deposit`
                            : 'Free borrow'
                          : mode === 'secondhand'
                          ? formatINR(item.secondhandPrice)
                          : formatINR(item.newPrice || item.retailPrice);

                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setSelectedMode(mode)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#5F7464] border-[#5F7464] text-[#FAF7F2]'
                              : 'bg-[#F2ECE1] border-[#E5DDD0] text-[#1F2120] hover:border-[#5F7464]/50'
                          }`}
                        >
                          <p className="text-xs font-medium">{MODE_LABELS[mode]}</p>
                          <p
                            className={`text-sm font-semibold tabular-nums mt-0.5 ${
                              active ? 'text-[#FAF7F2]' : 'text-[#1F2120]'
                            }`}
                          >
                            {priceTag}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isTimedMode && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="request-start-date"
                        className="block text-xs font-medium text-[#5C605B] mb-1.5"
                      >
                        Start date
                      </label>
                      <input
                        id="request-start-date"
                        type="date"
                        min={getTodayISO()}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-sm text-[#1F2120] focus:outline-none focus:border-[#5F7464]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="request-duration"
                        className="block text-xs font-medium text-[#5C605B] mb-1.5"
                      >
                        Duration (days)
                      </label>
                      <input
                        id="request-duration"
                        type="number"
                        min={1}
                        max={VALIDATION_LIMITS.maxDays}
                        value={durationDays}
                        onChange={(e) =>
                          setDurationDays(Math.max(1, Math.min(90, Number(e.target.value) || 1)))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-sm text-[#1F2120] tabular-nums focus:outline-none focus:border-[#5F7464]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="request-note"
                    className="block text-xs font-medium text-[#5C605B] mb-1.5"
                  >
                    Note for {item.ownerName} (pickup timing or sizing)
                  </label>
                  <textarea
                    id="request-note"
                    rows={2}
                    maxLength={VALIDATION_LIMITS.note.max}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="E.g., Need it for Saturday evening sangeet in Indiranagar."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F2ECE1] border border-[#E5DDD0] text-sm text-[#1F2120] placeholder:text-[#5C605B] focus:outline-none focus:border-[#5F7464]"
                  />
                </div>

                {/* Live Server-Computed Pricing Summary */}
                <div className="bg-[#F2ECE1] border border-[#E5DDD0] rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between text-[#5C605B]">
                    <span>
                      {selectedMode === 'rent'
                        ? `${formatINR(item.rentPricePerDay)} × ${durationDays} days`
                        : MODE_LABELS[selectedMode]}
                    </span>
                    <span className="tabular-nums text-[#1F2120]">
                      {estimating ? 'Calculating...' : formatINR(estimate?.baseCharge ?? 0)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#5C605B]">
                    <span>Care & verification fee</span>
                    <span className="tabular-nums text-[#1F2120]">
                      {formatINR(estimate?.serviceFee ?? 0)}
                    </span>
                  </div>

                  {(estimate?.depositAmount ?? 0) > 0 && (
                    <div className="flex items-center justify-between text-[#5C605B]">
                      <span>Refundable security deposit</span>
                      <span className="tabular-nums text-[#1F2120]">
                        {formatINR(estimate?.depositAmount ?? 0)}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#E0D6C6] flex items-center justify-between font-semibold text-[#1F2120]">
                    <span>Total payable</span>
                    <span className="text-base tabular-nums">
                      {formatINR(estimate?.totalPayableNow ?? 0)}
                    </span>
                  </div>

                  {(estimate?.savingsVsRetail ?? 0) > 0 && (
                    <p className="text-xs text-[#5F7464] pt-1">
                      You save {formatINR(estimate?.savingsVsRetail ?? 0)} ({estimate?.savingsPercent}% less than buying new at {formatINR(item.retailPrice)}).
                    </p>
                  )}
                </div>

                {submitError && (
                  <p className="text-xs text-[#8A3B2E] font-medium">{submitError}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting || signingIn}
                  className="w-full py-3 px-6 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Sending request...'
                    : user
                    ? `Send ${MODE_LABELS[selectedMode]} request`
                    : `Sign in with Google to ${MODE_LABELS[selectedMode].toLowerCase()}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
