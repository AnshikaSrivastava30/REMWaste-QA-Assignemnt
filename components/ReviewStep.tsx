"use client";

import { useState } from "react";
import { BookingState, computePriceBreakdown } from "@/lib/types";

interface Props {
  state: BookingState;
  onBack: () => void;
  onConfirmed: (bookingId: string) => void;
}

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(p);
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-surface-800 last:border-0">
      <span className="text-sm text-surface-400">{label}</span>
      <span className={`text-sm font-medium ${highlight ? "text-brand-400 text-base font-bold" : "text-white"}`}>
        {value}
      </span>
    </div>
  );
}

export default function ReviewStep({ state, onBack, onConfirmed }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const selectedSkip = state.skips.find((s) => s.id === state.selectedSkipId);
  const skipPrice = selectedSkip?.price ?? 0;
  const breakdown = computePriceBreakdown(skipPrice);

  const address = state.useManualEntry
    ? `${state.manualAddress.line1}, ${state.manualAddress.city} (${state.postcode})`
    : (() => {
        const a = state.addresses.find((a) => a.id === state.selectedAddressId);
        return a ? `${a.line1}, ${a.city} (${state.postcode})` : state.postcode;
      })();

  const wasteLabel = {
    general: "General Waste",
    heavy: "Heavy Waste",
    plasterboard: "Plasterboard",
  }[state.wasteType ?? "general"];

  const pbLabel = {
    plasterboard_only: "Plasterboard Only",
    mixed_general: "Mixed with General Waste",
    bagged_separately: "Bagged Separately",
    null: "",
  }[String(state.plasterboardOption) as "plasterboard_only" | "mixed_general" | "bagged_separately" | "null"];

  // Idempotency key — generated once per mount
  const [idempotencyKey] = useState(
    () => `book_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  );

  async function handleConfirm() {
    if (submitting || submitted) return; // prevent double submit
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/booking/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postcode: state.postcode,
          addressId: state.selectedAddressId,
          heavyWaste: state.heavyWaste,
          plasterboard: state.plasterboard,
          skipSize: selectedSkip?.size,
          price: skipPrice,
          idempotencyKey,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setError("This booking was already submitted. Please refresh to start again.");
        } else {
          setError(data.error || "Failed to confirm booking. Please try again.");
        }
        return;
      }

      setSubmitted(true);
      onConfirmed(data.bookingId);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="animate-slide-up" data-testid="step-review">
      <h2 className="font-display text-2xl font-bold text-white mb-1">Review your booking</h2>
      <p className="text-surface-400 text-sm mb-6">
        Check everything looks correct before confirming
      </p>

      {/* Booking Summary */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5 mb-4" data-testid="booking-summary">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-surface-500 mb-3">
          Booking Summary
        </h3>
        <Row label="Delivery address" value={address} />
        <Row label="Waste type" value={wasteLabel} />
        {state.plasterboard && pbLabel && (
          <Row label="Plasterboard handling" value={pbLabel} />
        )}
        <Row label="Skip size" value={selectedSkip?.size ?? "—"} />
        <Row label="Hire period" value="14 days" />
      </div>

      {/* Price Breakdown */}
      <div
        className="bg-surface-900 border border-surface-800 rounded-xl p-5 mb-4"
        data-testid="price-breakdown"
      >
        <h3 className="text-xs font-semibold uppercase tracking-widest text-surface-500 mb-3">
          Price Breakdown
        </h3>
        <Row label="Skip hire (ex. VAT)" value={formatPrice(breakdown.skipPrice)} />
        <Row label="VAT (20%)" value={formatPrice(breakdown.vat)} />
        <Row label="Permit & delivery" value="Included" />
        <div className="mt-3 pt-3 border-t-2 border-surface-700 flex justify-between items-center">
          <span className="text-sm font-semibold text-white">Total (inc. VAT)</span>
          <span
            className="text-2xl font-bold font-display text-brand-400"
            data-testid="total-price"
          >
            {formatPrice(breakdown.total)}
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          data-testid="confirm-error"
          className="mb-4 bg-red-950/40 border border-red-800 rounded-lg px-4 py-3 text-red-300 text-sm"
        >
          {error}
        </div>
      )}

      {/* Terms notice */}
      <p className="text-surface-500 text-xs mb-6">
        By confirming you agree to our{" "}
        <a href="#" className="text-brand-400 underline underline-offset-2 hover:text-brand-300">
          terms and conditions
        </a>
        . Payment is taken after delivery confirmation.
      </p>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          data-testid="back-btn-step4"
          onClick={onBack}
          disabled={submitting}
          className="px-5 py-3 border border-surface-700 text-surface-300 hover:border-surface-500
            hover:text-white rounded-lg transition-all duration-150 flex items-center gap-2
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>

        <button
          data-testid="confirm-btn"
          onClick={handleConfirm}
          disabled={submitting || submitted}
          aria-busy={submitting}
          className="px-8 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-surface-800 disabled:text-surface-600
            text-surface-950 font-bold rounded-lg transition-all duration-150 flex items-center gap-2
            text-base"
        >
          {submitting ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} strokeOpacity={0.25} />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
              </svg>
              Confirming…
            </>
          ) : (
            <>
              Confirm Booking
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M3 8l3.5 3.5L13 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
