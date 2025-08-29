import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface BookmarkDocument extends Document {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BookmarkSchema = new Schema<BookmarkDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

BookmarkSchema.index({ postId: 1, userId: 1 }, { unique: true });
BookmarkSchema.index({ userId: 1 });

export const Bookmark: Model<BookmarkDocument> =
  mongoose.models.Bookmark || mongoose.model<BookmarkDocument>("Bookmark", BookmarkSchema);



