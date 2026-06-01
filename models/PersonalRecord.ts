import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PersonalRecordSchema = new Schema(
  {
    userId: { type: String, required: true, default: "local", index: true },
    exerciseId: { type: String, required: true },
    exerciseName: { type: String, required: true },
    bestWeight: { type: Number, default: 0 },
    bestReps: { type: Number, default: 0 },
    bestVolume: { type: Number, default: 0 }, // weight * reps single-set best
    estimatedOneRepMax: { type: Number, default: 0 },
    achievedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

PersonalRecordSchema.index({ userId: 1, exerciseId: 1 }, { unique: true });

export type PersonalRecordDoc = InferSchemaType<typeof PersonalRecordSchema>;

export const PersonalRecord: Model<PersonalRecordDoc> =
  (mongoose.models.PersonalRecord as Model<PersonalRecordDoc>) ||
  mongoose.model<PersonalRecordDoc>("PersonalRecord", PersonalRecordSchema);
