import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizeWorkoutBody } from "@/lib/workoutPayload";
import { WorkoutSession } from "@/models/WorkoutSession";
import { PersonalRecord } from "@/models/PersonalRecord";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_USER = "local";

// GET /api/workout?status=completed&limit=30&month=2026-06
export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);
    const month = searchParams.get("month"); // YYYY-MM

    const query: Record<string, unknown> = { userId: DEFAULT_USER };
    if (status) query.status = status;
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      query.date = { $regex: `^${month}` };
    }

    const sessions = await WorkoutSession.find(query)
      .sort({ startedAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ ok: true, sessions });
  } catch (err) {
    console.error("[api/workout GET]", (err as Error).message);
    return NextResponse.json({ ok: true, sessions: [], offline: true });
  }
}

// POST /api/workout — upsert completed/active session
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body?.clientId) {
      return NextResponse.json({ ok: false, error: "clientId is required" }, { status: 400 });
    }

    await connectToDatabase();
    const userId = (body.userId as string) || DEFAULT_USER;
    const doc = normalizeWorkoutBody(body, userId);

    const saved = await WorkoutSession.findOneAndUpdate(
      { userId, clientId: doc.clientId },
      { $set: doc },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();

    if (doc.status === "completed") {
      await updatePersonalRecords(userId, doc.exercises as IncomingExercise[]);
    }

    return NextResponse.json({ ok: true, session: saved });
  } catch (err) {
    console.error("[api/workout POST]", (err as Error).message);
    return NextResponse.json(
      { ok: false, error: (err as Error).message, offline: true },
      { status: 503 },
    );
  }
}

interface IncomingSet {
  reps?: number;
  weight?: number;
  completed?: boolean;
}
interface IncomingExercise {
  exerciseId: string;
  name: string;
  sets?: IncomingSet[];
}

async function updatePersonalRecords(userId: string, exercises: IncomingExercise[]) {
  for (const ex of exercises) {
    if (!ex.exerciseId || !Array.isArray(ex.sets)) continue;

    let bestWeight = 0;
    let bestReps = 0;
    let bestVolume = 0;
    let best1RM = 0;

    for (const s of ex.sets) {
      if (!s.completed) continue;
      const w = s.weight ?? 0;
      const r = s.reps ?? 0;
      const vol = w * r;
      const oneRm = w * (1 + r / 30);
      if (w > bestWeight) bestWeight = w;
      if (r > bestReps) bestReps = r;
      if (vol > bestVolume) bestVolume = vol;
      if (oneRm > best1RM) best1RM = oneRm;
    }

    if (bestVolume === 0) continue;

    const existing = await PersonalRecord.findOne({ userId, exerciseId: ex.exerciseId });
    if (!existing || bestVolume > (existing.bestVolume ?? 0)) {
      await PersonalRecord.findOneAndUpdate(
        { userId, exerciseId: ex.exerciseId },
        {
          $set: {
            exerciseName: ex.name,
            bestWeight,
            bestReps,
            bestVolume,
            estimatedOneRepMax: Math.round(best1RM),
            achievedAt: new Date(),
          },
        },
        { upsert: true, setDefaultsOnInsert: true },
      );
    }
  }
}
