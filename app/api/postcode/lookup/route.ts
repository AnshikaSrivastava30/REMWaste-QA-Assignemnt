import { NextRequest, NextResponse } from "next/server";
import {
  getAddresses,
  isValidUKPostcode,
  normalizePostcode,
} from "@/lib/fixtures";

// Track first-call failures for BS1 4DJ (in-memory, resets on server restart)
const failureTracker = new Map<string, number>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPostcode: string = body?.postcode ?? "";

    if (!rawPostcode) {
      return NextResponse.json(
        { error: "postcode is required" },
        { status: 400 }
      );
    }

    if (!isValidUKPostcode(rawPostcode)) {
      return NextResponse.json(
        { error: "Invalid UK postcode format" },
        { status: 422 }
      );
    }

    const postcode = normalizePostcode(rawPostcode);

    // Simulated latency for M1 1AE
    if (postcode === "M1 1AE") {
      await new Promise((r) => setTimeout(r, 3000));
    }

    // First-call 500 error for BS1 4DJ
    if (postcode === "BS1 4DJ") {
      const attempts = failureTracker.get(postcode) ?? 0;
      if (attempts === 0) {
        failureTracker.set(postcode, 1);
        return NextResponse.json(
          { error: "Internal Server Error — please retry" },
          { status: 500 }
        );
      }
      // Reset after success so it can be demonstrated again next time
      failureTracker.set(postcode, 0);
    }

    const addresses = getAddresses(postcode);

    return NextResponse.json({ postcode, addresses });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
