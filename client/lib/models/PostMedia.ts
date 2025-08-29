import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface PostMediaDocument extends Document {
  postId: Types.ObjectId;
  cid: string;
  mimeType?: string | null;
  width?: number | null;
  height?: number | null;
  sizeBytes?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const PostMediaSchema = new Schema<PostMediaDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    cid: { type: String, required: true },
    mimeType: { type: String, default: null },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    sizeBytes: { type: Number, default: null },
  },
  { timestamps: true },
);

export const PostMedia: Model<PostMediaDocument> =
  mongoose.models.PostMedia || mongoose.model<PostMediaDocument>("PostMedia", PostMediaSchema);



