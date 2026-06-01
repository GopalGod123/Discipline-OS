import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { WorkoutSession } from "@/models/WorkoutSession";
import { PersonalRecord } from "@/models/PersonalRecord";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_USER = "local";

// GET /api/analytics?month=2026-06
export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");

    const match: Record<string, unknown> = { userId: DEFAULT_USER, status: "completed" };
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      match.date = { $regex: `^${month}` };
    }

    const [agg] = await WorkoutSession.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalWorkouts: { $sum: 1 },
          totalVolume: { $sum: "$totalVolume" },
          totalSets: { $sum: "$completedSets" },
          totalCalories: { $sum: "$caloriesEstimate" },
          totalDuration: { $sum: "$durationSeconds" },
        },
      },
    ]);

    const records = await PersonalRecord.find({ userId: DEFAULT_USER })
      .sort({ bestVolume: -1 })
      .limit(20)
      .lean();

    const recent = await WorkoutSession.find(match)
      .sort({ startedAt: -1 })
      .limit(30)
      .select("clientId dayLabel date startedAt totalVolume completedSets exercises.name exercises.muscleGroup exercises.sets")
      .lean();

    return NextResponse.json({
      ok: true,
      summary: agg ?? {
        totalWorkouts: 0,
        totalVolume: 0,
        totalSets: 0,
        totalCalories: 0,
        totalDuration: 0,
      },
      records,
      recent,
    });
  } catch (err) {
    console.error("[api/analytics]", (err as Error).message);
    return NextResponse.json({
      ok: true,
      offline: true,
      summary: {
        totalWorkouts: 0,
        totalVolume: 0,
        totalSets: 0,
        totalCalories: 0,
        totalDuration: 0,
      },
      records: [],
      recent: [],
    });
  }
}
