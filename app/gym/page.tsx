"use client";

import { useCallback, useEffect, useState } from "react";
import { StartWorkout } from "@/features/gym/components/StartWorkout";
import { ActiveWorkout } from "@/features/gym/components/ActiveWorkout";
import { WorkoutSummary } from "@/features/gym/components/WorkoutSummary";
import { useWorkoutSession } from "@/features/gym/hooks/useWorkoutSession";
import { useWorkoutSync } from "@/features/gym/hooks/useWorkoutSync";
import type { WorkoutSession } from "@/features/gym/types";

export default function GymPage() {
  const {
    session,
    hydrated,
    start,
    updateSet,
    addSet,
    removeSet,
    setExerciseNotes,
    setActiveExercise,
    pause,
    resume,
    finish,
    discard,
    setSyncHandler,
  } = useWorkoutSession();

  const { status, queueSync, syncNow } = useWorkoutSync();
  const [summary, setSummary] = useState<{
    session: WorkoutSession;
    newPRs: string[];
    cloudSaved: boolean;
  } | null>(null);

  // Wire background sync into every session mutation
  useEffect(() => {
    setSyncHandler(queueSync);
  }, [setSyncHandler, queueSync]);

  const handleFinish = useCallback(async () => {
    const result = finish();
    if (!result) return;
    const cloudSaved = await syncNow(result.session);
    setSummary({ ...result, cloudSaved });
  }, [finish, syncNow]);

  if (!hydrated) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-700 border-t-emerald-400" />
      </div>
    );
  }

  return (
    <>
      {session && session.status === "active" ? (
        <ActiveWorkout
          session={session}
          syncStatus={status}
          onUpdateSet={updateSet}
          onAddSet={addSet}
          onRemoveSet={removeSet}
          onNotes={setExerciseNotes}
          onSetActiveExercise={setActiveExercise}
          onPause={pause}
          onResume={resume}
          onFinish={handleFinish}
          onDiscard={discard}
        />
      ) : (
        <StartWorkout onStart={start} />
      )}

      {summary && (
        <WorkoutSummary
          session={summary.session}
          newPRs={summary.newPRs}
          cloudSaved={summary.cloudSaved}
          onClose={() => setSummary(null)}
        />
      )}
    </>
  );
}
