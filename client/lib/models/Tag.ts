import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface TagDocument extends Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const TagSchema = new Schema<TagDocument>(
  {
    name: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true },
);

export const Tag: Model<TagDocument> =
  mongoose.models.Tag || mongoose.model<TagDocument>("Tag", TagSchema);



