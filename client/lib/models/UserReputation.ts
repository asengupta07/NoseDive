import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface UserReputationDocument extends Document {
  userId: Types.ObjectId;
  score: number;
  level: number;
  updatedAt: Date;
  createdAt: Date;
}

const UserReputationSchema = new Schema<UserReputationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    score: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export const UserReputation: Model<UserReputationDocument> =
  mongoose.models.UserReputation || mongoose.model<UserReputationDocument>("UserReputation", UserReputationSchema);



