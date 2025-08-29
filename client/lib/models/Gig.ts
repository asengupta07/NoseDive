import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface GigDocument extends Document {
  title: string;
  company: string;
  description?: string | null;
  reward?: string | null;
  status: "OPEN" | "CLOSED";
  createdAt: Date;
  updatedAt: Date;
}

const GigSchema = new Schema<GigDocument>(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, default: null },
    reward: { type: String, default: null },
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
  },
  { timestamps: true },
);

export const Gig: Model<GigDocument> =
  mongoose.models.Gig || mongoose.model<GigDocument>("Gig", GigSchema);


