"use client";

import { useState } from "react";
import { BookingState, PlasterboardOption, WasteType } from "@/lib/types";

interface Props {
  state: BookingState;
  onUpdate: (partial: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
}

const WASTE_TYPES: { id: WasteType; label: string; description: string; icon: string }[] = [
  {
    id: "general",
    label: "General Waste",
    description: "Household rubbish, furniture, garden waste, light construction debris",
    icon: "🗑️",
  },
  {
    id: "heavy",
    label: "Heavy Waste",
    description: "Soil, concrete, bricks, rubble, tiles — dense materials",
    icon: "🪨",
  },
  {
    id: "plasterboard",
    label: "Plasterboard",
    description: "Drywall and plasterboard require special handling due to sulphate regulations",
    icon: "🧱",
  },
];

const PLASTERBOARD_OPTIONS: { id: PlasterboardOption; label: string; description: string }[] = [
  {
    id: "plasterboard_only",
    label: "Plasterboard Only",
    description: "Skip contains only clean plasterboard — most cost-effective option",
  },
  {
    id: "mixed_general",
    label: "Mixed with General Waste",
    description: "Plasterboard mixed with other waste — segregation surcharge applies",
  },
  {
    id: "bagged_separately",
    label: "Bagged Separately",
    description: "Plasterboard double-bagged inside the skip — meets landfill regulations",
  },
];

export default function WasteTypeStep({ state, onUpdate, onNext, onBack }: Props) {
  const [wasteType, setWasteType] = useState<WasteType | null>(state.wasteType);
  const [plasterboardOption, setPlasterboardOption] = useState<PlasterboardOption>(
    state.plasterboardOption
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isPlasterboard = wasteType === "plasterboard";
  const isHeavy = wasteType === "heavy";

  const canProceed =
    wasteType !== null &&
    (!isPlasterboard || plasterboardOption !== null);

  async function handleNext() {
    if (!canProceed) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/waste-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heavyWaste: isHeavy,
          plasterboard: isPlasterboard,
          plasterboardOption: isPlasterboard ? plasterboardOption : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to save waste type. Please try again.");
        return;
      }

      onUpdate({
        wasteType,
        heavyWaste: isHeavy,
        plasterboard: isPlasterboard,
        plasterboardOption: isPlasterboard ? plasterboardOption : null,
      });
      onNext();
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="animate-slide-up" data-testid="step-waste-type">
      <h2 className="font-display text-2xl font-bold text-white mb-1">
        What type of waste?
      </h2>
      <p className="text-surface-400 text-sm mb-6">
        Select the primary type of waste you're disposing of
      </p>

      {/* Waste Type Cards */}
      <div className="space-y-3" role="radiogroup" aria-label="Waste type">
        {WASTE_TYPES.map((type) => (
          <button
            key={type.id}
            data-testid={`waste-type-${type.id}`}
            onClick={() => {
              setWasteType(type.id);
              if (type.id !== "plasterboard") setPlasterboardOption(null);
              onUpdate({ wasteType: type.id });
            }}
            role="radio"
            aria-checked={wasteType === type.id}
            className={`
              w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-150 card-hover
              ${wasteType === type.id
                ? "border-brand-500 bg-brand-900/20"
                : "border-surface-700 bg-surface-900 hover:border-surface-500"
              }
            `}
          >
            <div className="flex items-start gap-4">
              <span className="text-2xl flex-shrink-0 mt-0.5" aria-hidden>
                {type.icon}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={`font-semibold ${wasteType === type.id ? "text-white" : "text-surface-200"}`}>
                    {type.label}
                  </span>
                  {wasteType === type.id && (
                    <span className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-surface-950" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l2.5 2.5L10 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </div>
                <p className="text-xs text-surface-400 mt-1 leading-relaxed">{type.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Plasterboard Branching */}
      {isPlasterboard && (
        <div
          className="mt-5 bg-amber-950/30 border border-amber-800/50 rounded-xl p-4 animate-fade-in"
          data-testid="plasterboard-options"
        >
          <div className="flex items-start gap-3 mb-4">
            <svg className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-amber-300 text-sm font-semibold">Plasterboard handling required</p>
              <p className="text-amber-400/80 text-xs mt-0.5">
                Plasterboard must be kept separate from biodegradable waste due to Environment Agency regulations.
                Choose how you'll be loading the skip:
              </p>
            </div>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Plasterboard handling option">
            {PLASTERBOARD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                data-testid={`plasterboard-option-${opt.id}`}
                onClick={() => setPlasterboardOption(opt.id)}
                role="radio"
                aria-checked={plasterboardOption === opt.id}
                className={`
                  w-full text-left px-4 py-3 rounded-lg border transition-all duration-150
                  ${plasterboardOption === opt.id
                    ? "border-amber-500 bg-amber-900/20"
                    : "border-surface-700 bg-surface-900 hover:border-surface-600"
                  }
                `}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-sm font-medium ${plasterboardOption === opt.id ? "text-amber-200" : "text-surface-200"}`}>
                      {opt.label}
                    </p>
                    <p className="text-xs text-surface-500 mt-0.5">{opt.description}</p>
                  </div>
                  {plasterboardOption === opt.id && (
                    <span className="w-4 h-4 rounded-full bg-amber-500 flex-shrink-0 flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-surface-950" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Heavy Waste Notice */}
      {isHeavy && (
        <div
          className="mt-5 bg-orange-950/30 border border-orange-800/50 rounded-xl p-4 animate-fade-in"
          data-testid="heavy-waste-notice"
        >
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-orange-300 text-sm font-semibold">Heavy waste restrictions apply</p>
              <p className="text-orange-400/80 text-xs mt-0.5">
                Skips 12 yards and above are unavailable for heavy waste due to weight limits.
                Suitable options will be highlighted in the next step.
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 text-red-400 text-sm bg-red-950/30 border border-red-800 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex justify-between">
        <button
          data-testid="back-btn-step2"
          onClick={onBack}
          className="px-5 py-3 border border-surface-700 text-surface-300 hover:border-surface-500
            hover:text-white rounded-lg transition-all duration-150 flex items-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <button
          data-testid="next-btn-step2"
          onClick={handleNext}
          disabled={!canProceed || submitting}
          className="px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-surface-800 disabled:text-surface-600
            text-surface-950 font-semibold rounded-lg transition-all duration-150 flex items-center gap-2"
        >
          {submitting ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} strokeOpacity={0.25} />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
              </svg>
              Saving…
            </>
          ) : (
            <>
              Continue
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
