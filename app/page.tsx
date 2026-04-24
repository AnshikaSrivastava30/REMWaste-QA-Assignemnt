"use client";

import { useState } from "react";
import { BookingState, Step } from "@/lib/types";
import StepIndicator from "@/components/StepIndicator";
import PostcodeStep from "@/components/PostcodeStep";
import WasteTypeStep from "@/components/WasteTypeStep";
import SkipStep from "@/components/SkipStep";
import ReviewStep from "@/components/ReviewStep";

const INITIAL_STATE: BookingState = {
  postcode: "",
  addresses: [],
  selectedAddressId: "",
  manualAddress: {},
  useManualEntry: false,
  wasteType: null,
  heavyWaste: false,
  plasterboard: false,
  plasterboardOption: null,
  skips: [],
  selectedSkipId: "",
  bookingId: "",
};

export default function BookingPage() {
  const [step, setStep] = useState<Step>(1);
  const [bookingState, setBookingState] = useState<BookingState>(INITIAL_STATE);
  const [bookingId, setBookingId] = useState("");

  function updateState(partial: Partial<BookingState>) {
    setBookingState((prev) => ({ ...prev, ...partial }));
  }

  if (bookingId) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 py-12">
        <div
          className="w-full max-w-md text-center animate-slide-up"
          data-testid="booking-confirmed"
        >
          <div className="w-20 h-20 rounded-full bg-brand-500/20 border-2 border-brand-500 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-brand-400" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Booking Confirmed!
          </h1>
          <p className="text-surface-400 mb-4">
            Your skip is on its way. We&apos;ll send confirmation to your email shortly.
          </p>
          <div className="bg-surface-900 border border-surface-800 rounded-xl px-6 py-4 inline-block mb-8">
            <p className="text-surface-500 text-xs uppercase tracking-widest mb-1">Booking Reference</p>
            <p
              className="font-display text-2xl font-bold text-brand-400 tracking-wider"
              data-testid="booking-id"
            >
              {bookingId}
            </p>
          </div>
          <div>
            <button
              data-testid="start-over-btn"
              onClick={() => {
                setBookingState(INITIAL_STATE);
                setBookingId("");
                setStep(1);
              }}
              className="text-surface-400 text-sm hover:text-white underline underline-offset-2"
            >
              Make another booking
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:py-14">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-surface-950" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 13V7l5-5 5 5v6a1 1 0 01-1 1H4a1 1 0 01-1-1z"
                  stroke="currentColor"
                  strokeWidth={1.5}
                />
                <path d="M6 13v-3h4v3" stroke="currentColor" strokeWidth={1.5} />
              </svg>
            </span>
            <span className="font-display font-bold text-white tracking-tight text-lg">SkipBook</span>
          </div>
          <p className="text-surface-500 text-sm">Fast, simple waste skip booking</p>
        </header>

        <StepIndicator current={step} />

        <div className="bg-surface-950 border border-surface-800 rounded-2xl p-6 sm:p-8">
          {step === 1 && (
            <PostcodeStep
              state={bookingState}
              onUpdate={updateState}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <WasteTypeStep
              state={bookingState}
              onUpdate={updateState}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <SkipStep
              state={bookingState}
              onUpdate={updateState}
              onNext={() => setStep(4)}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <ReviewStep
              state={bookingState}
              onBack={() => setStep(3)}
              onConfirmed={(id) => setBookingId(id)}
            />
          )}
        </div>

        <footer className="mt-8 text-center text-surface-600 text-xs">
          © 2024 SkipBook · All waste disposed responsibly · Environment Agency licensed
        </footer>
      </div>
    </main>
  );
}
