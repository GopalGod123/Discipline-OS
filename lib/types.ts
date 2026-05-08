export type Category =
  | "wake"
  | "meal"
  | "work"
  | "study"
  | "gym"
  | "hydration"
  | "recovery"
  | "sleep"
  | "health";

export const CATEGORY_COLORS: Record<Category, string> = {
  wake: "#f59e0b",
  meal: "#f97316",
  work: "#3b82f6",
  study: "#a855f7",
  gym: "#22c55e",
  hydration: "#06b6d4",
  recovery: "#ec4899",
  sleep: "#6366f1",
  health: "#14b8a6",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  wake: "Wake",
  meal: "Meal",
  work: "Work",
  study: "Study",
  gym: "Gym",
  hydration: "Hydration",
  recovery: "Recovery",
  sleep: "Sleep",
  health: "Health",
};

export interface ScheduleBlock {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  category: Category;
  notes?: string;
  days?: number[]; // 0=Sun..6=Sat; undefined = every day
}

export interface GymExercise {
  name: string;
  sets: number;
  reps: string;
  videoUrl?: string;
  notes?: string;
}

export interface GymMuscleGroup {
  name: string;
  exercises: GymExercise[];
}

export interface GymDay {
  label: string;
  dayNumbers: number[];
  muscleGroups: GymMuscleGroup[];
}

export interface DietMeal {
  time: string;
  label: string;
  items: string[];
  protein?: string;
  calories?: string;
  notes?: string;
}

export interface DayLog {
  date: string;
  completed: Record<string, boolean>;
  bloating: "low" | "medium" | "high" | null;
  waterGlasses: number;
  weight?: number;
  notes?: string;
}

export interface WeightEntry {
  date: string;
  kg: number;
}

export interface GymLog {
  date: string;
  dayLabel: string;
  completed: Record<string, boolean>; // "exerciseName" -> done
}

export interface DayHistory {
  date: string;
  completionPct: number;
  tasksCompleted: number;
  tasksTotal: number;
  waterGlasses: number;
  bloating: "low" | "medium" | "high" | null;
  weight?: number;
  gymDay?: string;
  gymCompleted?: number;
  gymTotal?: number;
}
