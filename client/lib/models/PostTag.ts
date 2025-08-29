import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface PostTagDocument extends Document {
  postId: Types.ObjectId;
  tagId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PostTagSchema = new Schema<PostTagDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    tagId: { type: Schema.Types.ObjectId, ref: "Tag", required: true },
  },
  { timestamps: true },
);

PostTagSchema.index({ postId: 1, tagId: 1 }, { unique: true });
PostTagSchema.index({ tagId: 1 });

export const PostTag: Model<PostTagDocument> =
  mongoose.models.PostTag || mongoose.model<PostTagDocument>("PostTag", PostTagSchema);



