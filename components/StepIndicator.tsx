"use client";

import { Step } from "@/lib/types";

interface Props {
  current: Step;
}

const STEPS = [
  { n: 1, label: "Location" },
  { n: 2, label: "Waste Type" },
  { n: 3, label: "Skip Size" },
  { n: 4, label: "Review" },
];

export default function StepIndicator({ current }: Props) {
  return (
    <nav aria-label="Booking progress" className="w-full mb-10">
      <ol className="flex items-center gap-0">
        {STEPS.map((step, i) => {
          const done = current > step.n;
          const active = current === step.n;

          return (
            <li key={step.n} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className={`
                    w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold
                    border-2 transition-all duration-300
                    ${done
                      ? "bg-brand-500 border-brand-500 text-surface-950"
                      : active
                      ? "bg-surface-900 border-brand-400 text-brand-400"
                      : "bg-surface-900 border-surface-700 text-surface-500"
                    }
                  `}
                  aria-current={active ? "step" : undefined}
                >
                  {done ? (
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M3 8l3.5 3.5L13 5"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    step.n
                  )}
                </div>
                <span
                  className={`text-xs font-medium tracking-wide ${
                    active ? "text-brand-400" : done ? "text-surface-200" : "text-surface-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {i < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mx-2 mb-5 transition-all duration-500 ${
                    done ? "bg-brand-500" : "bg-surface-800"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
