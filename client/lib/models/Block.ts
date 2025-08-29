import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface BlockDocument extends Document {
  blockerId: Types.ObjectId;
  blockedId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BlockSchema = new Schema<BlockDocument>(
  {
    blockerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    blockedId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

BlockSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });
BlockSchema.index({ blockedId: 1 });

export const Block: Model<BlockDocument> =
  mongoose.models.Block || mongoose.model<BlockDocument>("Block", BlockSchema);



