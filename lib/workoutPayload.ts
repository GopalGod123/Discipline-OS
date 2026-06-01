export interface WorkoutDbPayload {
  clientId: string;
  userId: string;
  dayLabel: string;
  date: string;
  startedAt: Date;
  endedAt?: Date;
  durationSeconds: number;
  totalVolume: number;
  totalSets: number;
  completedSets: number;
  caloriesEstimate: number;
  status: string;
  notes?: string;
  exercises: unknown[];
}

/** Normalize client JSON (ISO strings) into Mongoose-friendly document fields. */
export function normalizeWorkoutBody(body: Record<string, unknown>, userId: string): WorkoutDbPayload {
  const exercises = Array.isArray(body.exercises) ? body.exercises : [];

  return {
    clientId: String(body.clientId),
    userId,
    dayLabel: String(body.dayLabel ?? ""),
    date: String(body.date ?? ""),
    startedAt: body.startedAt ? new Date(body.startedAt as string) : new Date(),
    endedAt: body.endedAt ? new Date(body.endedAt as string) : undefined,
    durationSeconds: Number(body.durationSeconds) || 0,
    totalVolume: Number(body.totalVolume) || 0,
    totalSets: Number(body.totalSets) || 0,
    completedSets: Number(body.completedSets) || 0,
    caloriesEstimate: Number(body.caloriesEstimate) || 0,
    status: String(body.status ?? "active"),
    notes: body.notes != null ? String(body.notes) : undefined,
    exercises,
  };
}
