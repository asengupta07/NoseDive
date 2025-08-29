import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface ConversationParticipantDocument extends Document {
  conversationId: Types.ObjectId;
  userId: Types.ObjectId;
  joinedAt: Date;
  lastReadAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationParticipantSchema = new Schema<ConversationParticipantDocument>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    joinedAt: { type: Date, default: () => new Date() },
    lastReadAt: { type: Date, default: null },
  },
  { timestamps: true },
);

ConversationParticipantSchema.index({ conversationId: 1, userId: 1 }, { unique: true });
ConversationParticipantSchema.index({ userId: 1 });

export const ConversationParticipant: Model<ConversationParticipantDocument> =
  mongoose.models.ConversationParticipant || mongoose.model<ConversationParticipantDocument>(
    "ConversationParticipant",
    ConversationParticipantSchema,
  );



