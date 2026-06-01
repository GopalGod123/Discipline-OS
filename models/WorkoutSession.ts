import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SetLogSchema = new Schema(
  {
    setNumber: { type: Number, required: true },
    setType: {
      type: String,
      enum: ["warmup", "normal", "dropset", "failure"],
      default: "normal",
    },
    targetReps: { type: String },
    reps: { type: Number, default: 0 },
    weight: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    rpe: { type: Number },
    tempo: { type: String },
    restSeconds: { type: Number },
    completedAt: { type: Date },
  },
  { _id: false },
);

const ExerciseSessionSchema = new Schema(
  {
    exerciseId: { type: String, required: true },
    name: { type: String, required: true },
    muscleGroup: { type: String, required: true },
    isCompound: { type: Boolean, default: false },
    defaultRestSeconds: { type: Number, default: 60 },
    notes: { type: String },
    supersetGroup: { type: String },
    sets: { type: [SetLogSchema], default: [] },
  },
  { _id: false },
);

const WorkoutSessionSchema = new Schema(
  {
    // Multi-user ready. Defaults to a local single-user id until auth lands.
    userId: { type: String, required: true, default: "local", index: true },
    clientId: { type: String, required: true, index: true }, // localStorage session id for sync dedupe
    dayLabel: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    startedAt: { type: Date, required: true },
    endedAt: { type: Date },
    durationSeconds: { type: Number, default: 0 },
    totalVolume: { type: Number, default: 0 },
    totalSets: { type: Number, default: 0 },
    completedSets: { type: Number, default: 0 },
    caloriesEstimate: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["active", "completed", "abandoned"],
      default: "active",
    },
    notes: { type: String },
    exercises: { type: [ExerciseSessionSchema], default: [] },
  },
  { timestamps: true },
);

WorkoutSessionSchema.index({ userId: 1, clientId: 1 }, { unique: true });

export type WorkoutSessionDoc = InferSchemaType<typeof WorkoutSessionSchema>;

export const WorkoutSession: Model<WorkoutSessionDoc> =
  (mongoose.models.WorkoutSession as Model<WorkoutSessionDoc>) ||
  mongoose.model<WorkoutSessionDoc>("WorkoutSession", WorkoutSessionSchema);
