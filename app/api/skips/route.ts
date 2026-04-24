import { NextRequest, NextResponse } from "next/server";
import { getSkips, isValidUKPostcode } from "@/lib/fixtures";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const postcode = searchParams.get("postcode") ?? "";
    const heavyWasteParam = searchParams.get("heavyWaste");

    if (!postcode) {
      return NextResponse.json(
        { error: "postcode query param is required" },
        { status: 400 }
      );
    }

    // Accept postcode with or without space
    const normalized = postcode.replace(/([A-Z0-9]+)([0-9][A-Z]{2})$/i, "$1 $2");
    if (!isValidUKPostcode(normalized)) {
      return NextResponse.json(
        { error: "Invalid UK postcode" },
        { status: 422 }
      );
    }

    const heavyWaste = heavyWasteParam === "true";
    const skips = getSkips(heavyWaste);

    return NextResponse.json({ skips });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
