import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export const PostVisibility = {
  PUBLIC: "PUBLIC",
  FOLLOWERS: "FOLLOWERS",
  PRIVATE: "PRIVATE",
} as const;
export type PostVisibilityType = typeof PostVisibility[keyof typeof PostVisibility];

export interface PostDocument extends Document {
  authorId: Types.ObjectId;
  contentCid: string;
  contentText?: string | null;
  signature?: string | null;
  txHash?: string | null;
  chainId?: number | null;
  replyToId?: Types.ObjectId | null;
  visibility: PostVisibilityType;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<PostDocument>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentCid: { type: String, required: true },
    contentText: { type: String, default: null },
    signature: { type: String, default: null },
    txHash: { type: String, default: null },
    chainId: { type: Number, default: null },
    replyToId: { type: Schema.Types.ObjectId, ref: "Post", default: null, index: true },
    visibility: { type: String, enum: Object.values(PostVisibility), default: PostVisibility.PUBLIC },
  },
  { timestamps: true },
);

export const Post: Model<PostDocument> =
  mongoose.models.Post || mongoose.model<PostDocument>("Post", PostSchema);



