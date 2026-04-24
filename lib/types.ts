export type Step = 1 | 2 | 3 | 4;

export interface Address {
  id: string;
  line1: string;
  line2?: string;
  city: string;
  postcode?: string;
}

export type WasteType = "general" | "heavy" | "plasterboard";
export type PlasterboardOption =
  | "plasterboard_only"
  | "mixed_general"
  | "bagged_separately"
  | null;

export interface Skip {
  id: string;
  size: string;
  yards: number;
  price: number;
  disabled: boolean;
  disabledReason?: string;
  description: string;
  dimensions: string;
}

export interface BookingState {
  // Step 1
  postcode: string;
  addresses: Address[];
  selectedAddressId: string;
  manualAddress: Partial<Address>;
  useManualEntry: boolean;

  // Step 2
  wasteType: WasteType | null;
  heavyWaste: boolean;
  plasterboard: boolean;
  plasterboardOption: PlasterboardOption;

  // Step 3
  skips: Skip[];
  selectedSkipId: string;

  // Step 4
  bookingId: string;
}

export interface PriceBreakdown {
  skipPrice: number;
  vat: number;
  permitFee: number;
  total: number;
}

export function computePriceBreakdown(skipPrice: number): PriceBreakdown {
  const permitFee = 0; // included
  const vat = Math.round(skipPrice * 0.2 * 100) / 100;
  return {
    skipPrice,
    vat,
    permitFee,
    total: Math.round((skipPrice + vat) * 100) / 100,
  };
}
