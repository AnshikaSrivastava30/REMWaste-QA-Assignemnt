"use client";

import { useState } from "react";
import { Address, BookingState } from "@/lib/types";
import { isValidUKPostcode, normalizePostcode } from "@/lib/fixtures";

interface Props {
  state: BookingState;
  onUpdate: (partial: Partial<BookingState>) => void;
  onNext: () => void;
}

type LookupStatus = "idle" | "loading" | "success" | "empty" | "error";

export default function PostcodeStep({ state, onUpdate, onNext }: Props) {
  const [postcode, setPostcode] = useState(state.postcode || "");
  const [status, setStatus] = useState<LookupStatus>("idle");
  const [error, setError] = useState("");
  const [addresses, setAddresses] = useState<Address[]>(state.addresses || []);
  const [selected, setSelected] = useState(state.selectedAddressId || "");
  const [manual, setManual] = useState(state.useManualEntry || false);
  const [manualLine1, setManualLine1] = useState(state.manualAddress?.line1 || "");
  const [manualCity, setManualCity] = useState(state.manualAddress?.city || "");
  const [validationError, setValidationError] = useState("");

  const canSearch = postcode.trim().length >= 5;

  async function handleLookup(overridePostcode?: string) {
    const pc = overridePostcode ?? postcode;
    if (!isValidUKPostcode(pc)) {
      setValidationError("Please enter a valid UK postcode (e.g. SW1A 1AA)");
      return;
    }
    setValidationError("");
    setStatus("loading");
    setError("");
    setAddresses([]);
    setSelected("");

    try {
      const res = await fetch("/api/postcode/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postcode: pc }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      const addrs: Address[] = data.addresses;
      setAddresses(addrs);
      onUpdate({
        postcode: normalizePostcode(pc),
        addresses: addrs,
        selectedAddressId: "",
      });

      if (addrs.length === 0) {
        setStatus("empty");
      } else {
        setStatus("success");
      }
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
    }
  }

  function handleSelectAddress(id: string) {
    setSelected(id);
    onUpdate({ selectedAddressId: id, useManualEntry: false });
  }

  function handleManualToggle() {
    setManual(!manual);
    if (!manual) {
      setSelected("");
      onUpdate({ useManualEntry: true, selectedAddressId: "" });
    } else {
      onUpdate({ useManualEntry: false });
    }
  }

  const canProceed =
    (selected && !manual) ||
    (manual && manualLine1.trim().length > 0 && manualCity.trim().length > 0);

  function handleNext() {
    if (manual) {
      onUpdate({
        useManualEntry: true,
        manualAddress: { line1: manualLine1, city: manualCity },
        selectedAddressId: "manual",
      });
    }
    onNext();
  }

  return (
    <section className="animate-slide-up" data-testid="step-postcode">
      <h2 className="font-display text-2xl font-bold text-white mb-1">
        Where should we deliver?
      </h2>
      <p className="text-surface-400 text-sm mb-6">
        Enter your UK postcode to find your address
      </p>

      {/* Postcode Input */}
      <div className="flex gap-2 mb-2">
        <div className="flex-1">
          <input
            data-testid="postcode-input"
            type="text"
            value={postcode}
            onChange={(e) => {
              setPostcode(e.target.value.toUpperCase());
              setValidationError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canSearch) handleLookup();
            }}
            placeholder="e.g. SW1A 1AA"
            className="w-full bg-surface-900 border border-surface-700 text-white rounded-lg px-4 py-3 text-base
              placeholder:text-surface-500 focus:border-brand-400 focus:outline-none transition-colors
              font-body tracking-wider uppercase"
            aria-label="UK postcode"
            aria-invalid={!!validationError}
            aria-describedby={validationError ? "postcode-error" : undefined}
            maxLength={8}
            autoComplete="postal-code"
          />
        </div>
        <button
          data-testid="postcode-lookup-btn"
          onClick={() => handleLookup()}
          disabled={!canSearch || status === "loading"}
          className="px-5 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-surface-700 disabled:text-surface-500
            text-surface-950 font-semibold rounded-lg transition-all duration-150
            flex items-center gap-2 whitespace-nowrap"
          aria-label="Find addresses"
        >
          {status === "loading" ? (
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} strokeOpacity={0.25} />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth={1.8} />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
          )}
          {status === "loading" ? "Searching…" : "Find"}
        </button>
      </div>

      {validationError && (
        <p id="postcode-error" role="alert" className="text-red-400 text-sm mb-4" data-testid="validation-error">
          {validationError}
        </p>
      )}

      {/* Loading Skeleton */}
      {status === "loading" && (
        <div className="mt-4 space-y-2" data-testid="loading-state" role="status" aria-label="Looking up addresses">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-14 rounded-lg" />
          ))}
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div
          data-testid="error-state"
          role="alert"
          className="mt-4 bg-red-950/40 border border-red-800 rounded-lg p-4 flex items-start gap-3"
        >
          <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-9.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">
            <p className="text-red-300 text-sm">{error}</p>
            <button
              data-testid="retry-btn"
              onClick={() => handleLookup()}
              className="mt-2 text-brand-400 text-sm font-medium hover:text-brand-300 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {status === "empty" && (
        <div
          data-testid="empty-state"
          className="mt-4 bg-surface-900 border border-surface-700 rounded-lg p-6 text-center"
        >
          <svg className="w-8 h-8 text-surface-500 mx-auto mb-3" viewBox="0 0 24 24" fill="none">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth={1.5} />
          </svg>
          <p className="text-surface-300 font-medium mb-1">No addresses found</p>
          <p className="text-surface-500 text-sm mb-4">
            We couldn't find any addresses for <strong className="text-surface-300">{state.postcode}</strong>.
          </p>
          <button
            data-testid="manual-entry-btn"
            onClick={handleManualToggle}
            className="text-brand-400 text-sm font-medium hover:text-brand-300 underline underline-offset-2"
          >
            Enter address manually instead
          </button>
        </div>
      )}

      {/* Address List */}
      {status === "success" && addresses.length > 0 && (
        <div className="mt-4" data-testid="address-list">
          <p className="text-surface-400 text-xs mb-2">
            {addresses.length} address{addresses.length !== 1 ? "es" : ""} found
          </p>
          <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {addresses.map((addr) => (
              <li key={addr.id}>
                <button
                  data-testid={`address-option-${addr.id}`}
                  onClick={() => handleSelectAddress(addr.id)}
                  className={`
                    w-full text-left px-4 py-3 rounded-lg border transition-all duration-150 card-hover
                    ${selected === addr.id
                      ? "border-brand-500 bg-brand-900/20 text-white"
                      : "border-surface-700 bg-surface-900 text-surface-200 hover:border-surface-500"
                    }
                  `}
                  aria-pressed={selected === addr.id}
                >
                  <span className="text-sm font-medium">{addr.line1}</span>
                  {addr.line2 && (
                    <span className="text-xs text-surface-400 block">{addr.line2}</span>
                  )}
                  <span className="text-xs text-surface-400">{addr.city}</span>
                </button>
              </li>
            ))}
          </ul>

          <button
            data-testid="manual-entry-toggle"
            onClick={handleManualToggle}
            className="mt-3 text-surface-400 text-xs hover:text-surface-200 underline underline-offset-2"
          >
            {manual ? "Cancel manual entry" : "My address isn't listed"}
          </button>
        </div>
      )}

      {/* Manual Entry Form */}
      {manual && (
        <div className="mt-4 bg-surface-900 border border-surface-700 rounded-lg p-4 space-y-3" data-testid="manual-entry-form">
          <h3 className="text-sm font-semibold text-surface-200 mb-2">Enter address manually</h3>
          <div>
            <label className="block text-xs text-surface-400 mb-1" htmlFor="manual-line1">
              Address Line 1 *
            </label>
            <input
              id="manual-line1"
              data-testid="manual-line1"
              type="text"
              value={manualLine1}
              onChange={(e) => setManualLine1(e.target.value)}
              className="w-full bg-surface-800 border border-surface-600 text-white rounded-lg px-3 py-2.5 text-sm
                placeholder:text-surface-500 focus:border-brand-400 focus:outline-none"
              placeholder="e.g. 10 Downing Street"
              autoComplete="address-line1"
            />
          </div>
          <div>
            <label className="block text-xs text-surface-400 mb-1" htmlFor="manual-city">
              City *
            </label>
            <input
              id="manual-city"
              data-testid="manual-city"
              type="text"
              value={manualCity}
              onChange={(e) => setManualCity(e.target.value)}
              className="w-full bg-surface-800 border border-surface-600 text-white rounded-lg px-3 py-2.5 text-sm
                placeholder:text-surface-500 focus:border-brand-400 focus:outline-none"
              placeholder="e.g. London"
              autoComplete="address-level2"
            />
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="mt-8 flex justify-end">
        <button
          data-testid="next-btn-step1"
          onClick={handleNext}
          disabled={!canProceed}
          className="px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-surface-800 disabled:text-surface-600
            text-surface-950 font-semibold rounded-lg transition-all duration-150 flex items-center gap-2"
        >
          Continue
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}
