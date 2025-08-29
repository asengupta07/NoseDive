import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export const ReactionType = {
  LIKE: "LIKE",
  LOVE: "LOVE",
  LAUGH: "LAUGH",
  WOW: "WOW",
  SAD: "SAD",
  ANGRY: "ANGRY",
  REPOST: "REPOST",
} as const;
export type ReactionTypeType = typeof ReactionType[keyof typeof ReactionType];

export interface ReactionDocument extends Document {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  type: ReactionTypeType;
  createdAt: Date;
  updatedAt: Date;
}

const ReactionSchema = new Schema<ReactionDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: Object.values(ReactionType), required: true },
  },
  { timestamps: true },
);

ReactionSchema.index({ postId: 1, userId: 1, type: 1 }, { unique: true });
ReactionSchema.index({ userId: 1 });

export const Reaction: Model<ReactionDocument> =
  mongoose.models.Reaction || mongoose.model<ReactionDocument>("Reaction", ReactionSchema);



