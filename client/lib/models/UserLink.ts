import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface UserLinkDocument extends Document {
  userId: Types.ObjectId;
  platform: string;
  url: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserLinkSchema = new Schema<UserLinkDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    platform: { type: String, required: true },
    url: { type: String, required: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const UserLink: Model<UserLinkDocument> =
  mongoose.models.UserLink || mongoose.model<UserLinkDocument>("UserLink", UserLinkSchema);



