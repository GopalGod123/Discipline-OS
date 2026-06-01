export type SetType = "warmup" | "normal" | "dropset" | "failure";

export interface SetLog {
  setNumber: number;
  setType: SetType;
  targetReps?: string;
  reps: number;
  weight: number;
  completed: boolean;
  rpe?: number;
  tempo?: string;
  restSeconds?: number;
  completedAt?: string; // ISO
}

export interface ExerciseTutorial {
  videoUrl?: string;
  gifUrl?: string;
  cues?: string[];
  mistakes?: string[];
  muscles?: string[];
}

export interface ExerciseSession {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  isCompound: boolean;
  defaultRestSeconds: number;
  notes?: string;
  supersetGroup?: string;
  tutorial?: ExerciseTutorial;
  sets: SetLog[];
}

export type WorkoutStatus = "active" | "completed" | "abandoned";

export interface WorkoutSession {
  clientId: string; // unique local id, used for DB sync dedupe
  userId: string; // "local" until auth
  dayLabel: string;
  date: string; // YYYY-MM-DD
  startedAt: string; // ISO
  endedAt?: string; // ISO
  pausedAccumMs: number; // total paused time
  pausedAt?: string; // ISO when currently paused
  status: WorkoutStatus;
  activeExerciseIndex: number;
  notes?: string;
  exercises: ExerciseSession[];
}

export interface WorkoutTotals {
  durationSeconds: number;
  totalVolume: number;
  totalSets: number;
  completedSets: number;
  caloriesEstimate: number;
}

// Catalog entry (template) derived from data/gym.json
export interface CatalogExercise {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  defaultSets: number;
  targetReps: string;
  isCompound: boolean;
  defaultRestSeconds: number;
  tutorial?: ExerciseTutorial;
}

export interface CatalogDay {
  label: string;
  dayNumbers: number[];
  exercises: CatalogExercise[];
}
