import mongoose, { Schema, type Model, type Document } from "mongoose";

export interface InterestDocument extends Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const InterestSchema = new Schema<InterestDocument>(
  {
    name: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true },
);

export const Interest: Model<InterestDocument> =
  mongoose.models.Interest || mongoose.model<InterestDocument>("Interest", InterestSchema);


