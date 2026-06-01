import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// Structured for future auth. Currently a placeholder single "local" user.
const UserSchema = new Schema(
  {
    externalId: { type: String, index: true }, // future auth provider id
    name: { type: String },
    email: { type: String, index: true },
    bodyWeightKg: { type: Number },
    preferredUnits: { type: String, enum: ["kg", "lb"], default: "kg" },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) ||
  mongoose.model<UserDoc>("User", UserSchema);
