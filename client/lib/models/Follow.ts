import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface FollowDocument extends Document {
  followerId: Types.ObjectId;
  followingId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FollowSchema = new Schema<FollowDocument>(
  {
    followerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    followingId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

FollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
FollowSchema.index({ followingId: 1 });

export const Follow: Model<FollowDocument> =
  mongoose.models.Follow || mongoose.model<FollowDocument>("Follow", FollowSchema);



