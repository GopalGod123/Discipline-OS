import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { WorkoutSession } from "@/models/WorkoutSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_USER = "local";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const session = await WorkoutSession.findOne({
      userId: DEFAULT_USER,
      clientId: id,
    }).lean();
    if (!session) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, session });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    await WorkoutSession.deleteOne({ userId: DEFAULT_USER, clientId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 },
    );
  }
}
