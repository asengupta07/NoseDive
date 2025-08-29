import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface MentionDocument extends Document {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MentionSchema = new Schema<MentionDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

MentionSchema.index({ postId: 1, userId: 1 }, { unique: true });
MentionSchema.index({ userId: 1 });

export const Mention: Model<MentionDocument> =
  mongoose.models.Mention || mongoose.model<MentionDocument>("Mention", MentionSchema);



