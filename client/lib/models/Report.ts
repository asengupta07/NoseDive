import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export const ReportStatus = {
  OPEN: "OPEN",
  REVIEWED: "REVIEWED",
  ACTION_TAKEN: "ACTION_TAKEN",
  DISMISSED: "DISMISSED",
} as const;
export type ReportStatusType = typeof ReportStatus[keyof typeof ReportStatus];

export interface ReportDocument extends Document {
  status: ReportStatusType;
  reporterId: Types.ObjectId;
  targetUserId?: Types.ObjectId | null;
  targetPostId?: Types.ObjectId | null;
  reason: string;
  details?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<ReportDocument>(
  {
    status: { type: String, enum: Object.values(ReportStatus), default: ReportStatus.OPEN },
    reporterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetUserId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    targetPostId: { type: Schema.Types.ObjectId, ref: "Post", default: null, index: true },
    reason: { type: String, required: true },
    details: { type: String, default: null },
  },
  { timestamps: true },
);

export const Report: Model<ReportDocument> =
  mongoose.models.Report || mongoose.model<ReportDocument>("Report", ReportSchema);



