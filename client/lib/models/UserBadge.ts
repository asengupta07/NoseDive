import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface UserBadgeDocument extends Document {
  userId: Types.ObjectId;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserBadgeSchema = new Schema<UserBadgeDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: null },
    iconUrl: { type: String, default: null },
  },
  { timestamps: true },
);

export const UserBadge: Model<UserBadgeDocument> =
  mongoose.models.UserBadge || mongoose.model<UserBadgeDocument>("UserBadge", UserBadgeSchema);



