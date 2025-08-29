import mongoose, { Schema, type Model, type Document, Types } from "mongoose";

export interface UserDocument extends Document {
  handle?: string | null;
  bio?: string | null;
  profilePicUrl?: string | null;
  walletAddress: string;
  isOnboarded: boolean;
  interests: Types.ObjectId[];
  encryptionSalt?: string | null;
  currentStep?: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    handle: { type: String, required: false, unique: true, index: true, sparse: true },
    bio: { type: String, default: null },
    profilePicUrl: { type: String, default: null },
    walletAddress: { type: String, required: true, unique: true },
    isOnboarded: { type: Boolean, default: false },
    interests: [{ type: Schema.Types.ObjectId, ref: "Interest" }],
    encryptionSalt: { type: String, default: null },
    currentStep: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export const User: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>("User", UserSchema);


