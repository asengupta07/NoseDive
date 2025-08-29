import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export const NotificationType = {
  FOLLOW: "FOLLOW",
  MENTION: "MENTION",
  REPLY: "REPLY",
  REACTION: "REACTION",
  REPOST: "REPOST",
  MESSAGE: "MESSAGE",
  TIP: "TIP",
} as const;
export type NotificationTypeType = typeof NotificationType[keyof typeof NotificationType];

export interface NotificationDocument extends Document {
  userId: Types.ObjectId;
  type: NotificationTypeType;
  data: Record<string, unknown>;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: Object.values(NotificationType), required: true, index: true },
    data: { type: Schema.Types.Mixed, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Notification: Model<NotificationDocument> =
  mongoose.models.Notification || mongoose.model<NotificationDocument>("Notification", NotificationSchema);



