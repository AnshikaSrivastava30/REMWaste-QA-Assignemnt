import { NextRequest, NextResponse } from "next/server";
import { isValidUKPostcode } from "@/lib/fixtures";

// Track confirmed bookings to prevent double-submit
const confirmedBookings = new Set<string>();

function generateBookingId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "BK-";
  for (let i = 0; i < 5; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      postcode,
      addressId,
      heavyWaste,
      plasterboard,
      skipSize,
      price,
      idempotencyKey,
    } = body;

    // Idempotency check
    if (idempotencyKey && confirmedBookings.has(idempotencyKey)) {
      return NextResponse.json(
        { error: "Booking already confirmed (duplicate submission)" },
        { status: 409 }
      );
    }

    // Validation
    if (!postcode || !addressId || !skipSize || price === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: postcode, addressId, skipSize, price" },
        { status: 400 }
      );
    }

    if (!isValidUKPostcode(postcode)) {
      return NextResponse.json(
        { error: "Invalid postcode" },
        { status: 422 }
      );
    }

    if (typeof heavyWaste !== "boolean" || typeof plasterboard !== "boolean") {
      return NextResponse.json(
        { error: "heavyWaste and plasterboard must be booleans" },
        { status: 400 }
      );
    }

    if (typeof price !== "number" || price <= 0) {
      return NextResponse.json(
        { error: "price must be a positive number" },
        { status: 400 }
      );
    }

    // Register idempotency key
    if (idempotencyKey) {
      confirmedBookings.add(idempotencyKey);
    }

    const bookingId = generateBookingId();

    return NextResponse.json({ status: "success", bookingId });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
