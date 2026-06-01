import gymData from "@/data/gym.json";
import type { GymDay } from "@/lib/types";
import type { CatalogDay, CatalogExercise, ExerciseTutorial } from "./types";

const gymDays = gymData as GymDay[];

const COMPOUND_KEYWORDS = [
  "press",
  "squat",
  "deadlift",
  "row",
  "pulldown",
  "pull-up",
  "pullup",
  "chin",
  "lunge",
  "dip",
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isCompound(name: string): boolean {
  const lower = name.toLowerCase();
  // Pec deck / chest fly / lateral raise are isolation even if "press"-adjacent
  if (lower.includes("fly") || lower.includes("raise") || lower.includes("curl")) return false;
  return COMPOUND_KEYWORDS.some((k) => lower.includes(k));
}

function defaultRest(compound: boolean): number {
  return compound ? 105 : 50;
}

/** Convert a YouTube watch/short URL into an embeddable URL for in-app playback. */
export function toYouTubeEmbed(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    let id = "";
    if (u.hostname.includes("youtu.be")) {
      id = u.pathname.slice(1);
    } else if (u.searchParams.get("v")) {
      id = u.searchParams.get("v") as string;
    } else if (u.pathname.includes("/embed/")) {
      return url;
    }
    if (!id) return undefined;
    return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
  } catch {
    return undefined;
  }
}

function buildTutorial(name: string, muscleGroup: string, videoUrl?: string, notes?: string): ExerciseTutorial {
  const cues: string[] = [];
  if (notes) cues.push(notes);
  cues.push("Control the eccentric (lowering) phase for 2-3 seconds.");
  cues.push("Keep tension on the target muscle through the full range.");

  return {
    videoUrl: toYouTubeEmbed(videoUrl),
    muscles: [muscleGroup],
    cues,
    mistakes: [
      "Using momentum or swinging the weight",
      "Cutting the range of motion short",
      "Going too heavy and losing form",
    ],
  };
}

export const CATALOG: CatalogDay[] = gymDays.map((day) => ({
  label: day.label,
  dayNumbers: day.dayNumbers,
  exercises: day.muscleGroups.flatMap((mg) =>
    mg.exercises.map<CatalogExercise>((ex) => {
      const compound = isCompound(ex.name);
      return {
        exerciseId: slugify(ex.name),
        name: ex.name,
        muscleGroup: mg.name,
        defaultSets: ex.sets,
        targetReps: ex.reps,
        isCompound: compound,
        defaultRestSeconds: defaultRest(compound),
        tutorial: buildTutorial(ex.name, mg.name, ex.videoUrl, ex.notes),
      };
    }),
  ),
}));

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getTodayCatalogIndex(): number {
  const today = new Date().getDay();
  const idx = CATALOG.findIndex((d) => d.dayNumbers.includes(today));
  return idx >= 0 ? idx : 0;
}

export function getCatalogDay(label: string): CatalogDay | undefined {
  return CATALOG.find((d) => d.label === label);
}
