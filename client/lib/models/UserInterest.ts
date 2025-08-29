import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface UserInterestDocument extends Document {
  userId: Types.ObjectId;
  interestId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserInterestSchema = new Schema<UserInterestDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    interestId: { type: Schema.Types.ObjectId, ref: "Interest", required: true },
  },
  { timestamps: true },
);

UserInterestSchema.index({ userId: 1, interestId: 1 }, { unique: true });
UserInterestSchema.index({ interestId: 1 });

export const UserInterest: Model<UserInterestDocument> =
  mongoose.models.UserInterest || mongoose.model<UserInterestDocument>("UserInterest", UserInterestSchema);



