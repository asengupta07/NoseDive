import mongoose, { Schema, type Document, type Model, Types } from "mongoose";
import { PostVisibility } from "./Post";

export interface UserSettingsDocument extends Document {
  userId: Types.ObjectId;
  defaultVisibility: keyof typeof PostVisibility;
  language?: string | null;
  emailNotifications: boolean;
  pushNotifications: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSettingsSchema = new Schema<UserSettingsDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    defaultVisibility: {
      type: String,
      enum: Object.values(PostVisibility),
      default: PostVisibility.PUBLIC,
    },
    language: { type: String, default: null },
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const UserSettings: Model<UserSettingsDocument> =
  mongoose.models.UserSettings || mongoose.model<UserSettingsDocument>("UserSettings", UserSettingsSchema);



