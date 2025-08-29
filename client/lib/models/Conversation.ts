import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ConversationDocument extends Document {
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<ConversationDocument>(
  {},
  { timestamps: true },
);

export const Conversation: Model<ConversationDocument> =
  mongoose.models.Conversation || mongoose.model<ConversationDocument>("Conversation", ConversationSchema);



