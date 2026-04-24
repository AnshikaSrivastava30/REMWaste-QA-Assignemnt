import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { heavyWaste, plasterboard, plasterboardOption } = body;

    if (typeof heavyWaste !== "boolean" || typeof plasterboard !== "boolean") {
      return NextResponse.json(
        { error: "heavyWaste and plasterboard must be booleans" },
        { status: 400 }
      );
    }

    if (plasterboard && !plasterboardOption) {
      return NextResponse.json(
        { error: "plasterboardOption is required when plasterboard is true" },
        { status: 400 }
      );
    }

    const validOptions = ["plasterboard_only", "mixed_general", "bagged_separately", null];
    if (!validOptions.includes(plasterboardOption)) {
      return NextResponse.json(
        { error: "Invalid plasterboardOption" },
        { status: 422 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
