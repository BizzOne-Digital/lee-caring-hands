import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { appointmentStatuses } from "@/config/site";

const AppointmentSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", default: null },
    serviceTitle: { type: String, default: "General consultation", maxlength: 120 },
    preferredDate: { type: String, required: true, maxlength: 10 }, // YYYY-MM-DD
    preferredTime: { type: String, required: true, maxlength: 40 },
    relationship: { type: String, default: "", maxlength: 60 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: appointmentStatuses, default: "pending", index: true },
  },
  { timestamps: true }
);
AppointmentSchema.index({ createdAt: -1 });
AppointmentSchema.index({ preferredDate: 1 });
AppointmentSchema.index({ fullName: "text", email: "text", phone: "text" });

export type AppointmentDoc = InferSchemaType<typeof AppointmentSchema>;
export const Appointment: Model<AppointmentDoc> = models.Appointment || model("Appointment", AppointmentSchema);
