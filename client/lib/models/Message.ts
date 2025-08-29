import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface MessageDocument extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  contentCid: string;
  contentText?: string | null;
  signature?: string | null;
  txHash?: string | null;
  chainId?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<MessageDocument>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentCid: { type: String, required: true },
    contentText: { type: String, default: null },
    signature: { type: String, default: null },
    txHash: { type: String, default: null },
    chainId: { type: Number, default: null },
  },
  { timestamps: true },
);

export const Message: Model<MessageDocument> =
  mongoose.models.Message || mongoose.model<MessageDocument>("Message", MessageSchema);



