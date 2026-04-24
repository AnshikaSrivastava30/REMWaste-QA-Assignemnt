import { Address, Skip } from "./types";

// ─── Address Fixtures ─────────────────────────────────────────────────────────

export const ADDRESS_FIXTURES: Record<string, Address[]> = {
  "SW1A 1AA": [
    { id: "addr_1", line1: "10 Downing Street", city: "London" },
    { id: "addr_2", line1: "11 Downing Street", city: "London" },
    { id: "addr_3", line1: "12 Downing Street", city: "London" },
    { id: "addr_4", line1: "1 Horse Guards Road", city: "London" },
    { id: "addr_5", line1: "2 Horse Guards Road", city: "London" },
    { id: "addr_6", line1: "70 Whitehall", city: "London" },
    { id: "addr_7", line1: "72 Whitehall", city: "London" },
    { id: "addr_8", line1: "74 Whitehall", city: "London" },
    { id: "addr_9", line1: "1 Parliament Street", city: "London" },
    { id: "addr_10", line1: "3 Parliament Street", city: "London" },
    { id: "addr_11", line1: "5 Parliament Street", city: "London" },
    { id: "addr_12", line1: "7 Parliament Street", city: "London" },
    { id: "addr_13", line1: "9 Parliament Street", city: "London" },
  ],
  "EC1A 1BB": [], // empty state
  "M1 1AE": [
    // simulated latency — addresses still returned
    { id: "addr_m1", line1: "1 Piccadilly Gardens", city: "Manchester" },
    { id: "addr_m2", line1: "3 Market Street", city: "Manchester" },
    { id: "addr_m3", line1: "5 Deansgate", city: "Manchester" },
  ],
  "BS1 4DJ": [
    // 500 on first call, success on retry — handled in route
    { id: "addr_b1", line1: "1 Harbourside", city: "Bristol" },
    { id: "addr_b2", line1: "2 Harbourside", city: "Bristol" },
    { id: "addr_b3", line1: "3 Harbourside", city: "Bristol" },
  ],
};

export function getAddresses(postcode: string): Address[] {
  const normalized = postcode.toUpperCase().replace(/\s+/g, " ").trim();
  return (
    ADDRESS_FIXTURES[normalized] ?? [
      { id: "addr_gen1", line1: "1 High Street", city: "London" },
      { id: "addr_gen2", line1: "2 High Street", city: "London" },
      { id: "addr_gen3", line1: "3 High Street", city: "London" },
    ]
  );
}

// ─── Skip Fixtures ────────────────────────────────────────────────────────────

const BASE_SKIPS: Skip[] = [
  {
    id: "skip_2yd",
    size: "2-yard",
    yards: 2,
    price: 80,
    disabled: false,
    description: "Ideal for small clearances",
    dimensions: "1.2m × 0.9m × 0.9m",
  },
  {
    id: "skip_4yd",
    size: "4-yard",
    yards: 4,
    price: 120,
    disabled: false,
    description: "Perfect for kitchen or bathroom renovations",
    dimensions: "1.8m × 1.2m × 1.0m",
  },
  {
    id: "skip_6yd",
    size: "6-yard",
    yards: 6,
    price: 155,
    disabled: false,
    description: "Most popular — versatile for most projects",
    dimensions: "2.4m × 1.5m × 1.2m",
  },
  {
    id: "skip_8yd",
    size: "8-yard",
    yards: 8,
    price: 195,
    disabled: false,
    description: "Large home clearances or big builds",
    dimensions: "3.0m × 1.7m × 1.4m",
  },
  {
    id: "skip_10yd",
    size: "10-yard",
    yards: 10,
    price: 230,
    disabled: false,
    description: "Commercial or extensive residential projects",
    dimensions: "3.5m × 1.8m × 1.5m",
  },
  {
    id: "skip_12yd",
    size: "12-yard",
    yards: 12,
    price: 260,
    disabled: false,
    description: "Large commercial clearances",
    dimensions: "3.8m × 1.8m × 1.7m",
  },
  {
    id: "skip_14yd",
    size: "14-yard",
    yards: 14,
    price: 295,
    disabled: false,
    description: "Major construction projects",
    dimensions: "4.5m × 1.9m × 1.8m",
  },
  {
    id: "skip_16yd",
    size: "16-yard",
    yards: 16,
    price: 340,
    disabled: false,
    description: "Demolition and largest clearances",
    dimensions: "5.0m × 2.0m × 2.0m",
  },
];

export function getSkips(heavyWaste: boolean): Skip[] {
  return BASE_SKIPS.map((skip) => {
    if (heavyWaste && (skip.yards >= 12)) {
      return {
        ...skip,
        disabled: true,
        disabledReason: "Not available for heavy waste",
      };
    }
    return skip;
  });
}

// ─── Postcode Validation ──────────────────────────────────────────────────────

export function isValidUKPostcode(postcode: string): boolean {
  const regex =
    /^[A-Z]{1,2}[0-9][0-9A-Z]?\s?[0-9][A-Z]{2}$/i;
  return regex.test(postcode.trim());
}

export function normalizePostcode(postcode: string): string {
  const stripped = postcode.toUpperCase().replace(/\s+/g, "");
  // Insert space before last 3 chars
  return stripped.slice(0, -3) + " " + stripped.slice(-3);
}
