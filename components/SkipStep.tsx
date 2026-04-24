"use client";

import { useEffect, useState } from "react";
import { BookingState, Skip } from "@/lib/types";

interface Props {
  state: BookingState;
  onUpdate: (partial: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
}

type FetchStatus = "idle" | "loading" | "success" | "error";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
  }).format(p);
}

export default function SkipStep({ state, onUpdate, onNext, onBack }: Props) {
  const [skips, setSkips] = useState<Skip[]>(state.skips || []);
  const [selected, setSelected] = useState(state.selectedSkipId || "");
  const [status, setStatus] = useState<FetchStatus>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSkips();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchSkips() {
    setStatus("loading");
    setError("");

    const postcodeParam = (state.postcode || "SW1A1AA").replace(/\s/g, "");

    try {
      const res = await fetch(
        `/api/skips?postcode=${encodeURIComponent(postcodeParam)}&heavyWaste=${state.heavyWaste}`
      );
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Failed to load skip options.");
        return;
      }

      setSkips(data.skips);
      onUpdate({ skips: data.skips });
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Network error loading skip options.");
    }
  }

  function handleSelect(skip: Skip) {
    if (skip.disabled) return;
    setSelected(skip.id);
    onUpdate({ selectedSkipId: skip.id });
  }

  const canProceed = !!selected;

  const selectedSkip = skips.find((s) => s.id === selected);

  return (
    <section className="animate-slide-up" data-testid="step-skip">
      <h2 className="font-display text-2xl font-bold text-white mb-1">
        Choose your skip size
      </h2>
      <p className="text-surface-400 text-sm mb-6">
        All skips include 14-day hire. Prices shown{" "}
        <span className="text-surface-300">ex. VAT</span>.
        {state.heavyWaste && (
          <span className="text-orange-400 ml-1">
            Some sizes unavailable for heavy waste.
          </span>
        )}
      </p>

      {/* Loading skeleton */}
      {status === "loading" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="skips-loading" role="status" aria-label="Loading skip options">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-xl" />
          ))}
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div
          data-testid="skips-error"
          role="alert"
          className="bg-red-950/40 border border-red-800 rounded-lg p-4 flex items-start gap-3"
        >
          <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-9.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-red-300 text-sm">{error}</p>
            <button
              data-testid="skips-retry-btn"
              onClick={fetchSkips}
              className="mt-2 text-brand-400 text-sm font-medium underline underline-offset-2 hover:text-brand-300"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Skip Grid */}
      {status === "success" && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          role="radiogroup"
          aria-label="Skip size"
          data-testid="skips-list"
        >
          {skips.map((skip) => (
            <button
              key={skip.id}
              data-testid={`skip-option-${skip.id}`}
              onClick={() => handleSelect(skip)}
              disabled={skip.disabled}
              role="radio"
              aria-checked={selected === skip.id}
              aria-disabled={skip.disabled}
              className={`
                relative text-left rounded-xl border-2 p-4 transition-all duration-150
                ${skip.disabled
                  ? "border-surface-800 bg-surface-900/50 cursor-not-allowed disabled-card opacity-50"
                  : selected === skip.id
                  ? "border-brand-500 bg-brand-900/20 card-hover"
                  : "border-surface-700 bg-surface-900 hover:border-surface-500 card-hover"
                }
              `}
            >
              {/* Disabled badge */}
              {skip.disabled && (
                <span
                  data-testid={`skip-disabled-badge-${skip.id}`}
                  className="absolute top-3 right-3 text-[10px] font-semibold bg-surface-800 text-surface-400
                    px-2 py-0.5 rounded-full border border-surface-700"
                >
                  Unavailable
                </span>
              )}

              {/* Selected check */}
              {selected === skip.id && !skip.disabled && (
                <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center">
                  <svg className="w-3 h-3 text-surface-950" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l2.5 2.5L10 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}

              <div className="mb-3">
                <span className={`text-lg font-bold font-display ${skip.disabled ? "text-surface-600" : "text-white"}`}>
                  {skip.size}
                </span>
                <span className={`text-xs ml-2 ${skip.disabled ? "text-surface-700" : "text-surface-500"}`}>
                  ({skip.yards} yd³)
                </span>
              </div>

              <p className={`text-xs leading-relaxed mb-3 ${skip.disabled ? "text-surface-700" : "text-surface-400"}`}>
                {skip.disabled && skip.disabledReason ? skip.disabledReason : skip.description}
              </p>

              <div className="flex items-end justify-between">
                <span className={`text-xs ${skip.disabled ? "text-surface-700" : "text-surface-500"}`}>
                  {skip.dimensions}
                </span>
                <span className={`text-xl font-bold font-display ${skip.disabled ? "text-surface-700" : "text-brand-400"}`}>
                  {formatPrice(skip.price)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex justify-between items-center">
        <button
          data-testid="back-btn-step3"
          onClick={onBack}
          className="px-5 py-3 border border-surface-700 text-surface-300 hover:border-surface-500
            hover:text-white rounded-lg transition-all duration-150 flex items-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>

        {selectedSkip && (
          <span className="text-surface-400 text-sm hidden sm:block">
            Selected: <strong className="text-white">{selectedSkip.size}</strong> —{" "}
            <strong className="text-brand-400">{formatPrice(selectedSkip.price)}</strong>
          </span>
        )}

        <button
          data-testid="next-btn-step3"
          onClick={onNext}
          disabled={!canProceed}
          className="px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-surface-800 disabled:text-surface-600
            text-surface-950 font-semibold rounded-lg transition-all duration-150 flex items-center gap-2"
        >
          Review Booking
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}
