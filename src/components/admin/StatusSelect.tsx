"use client";

import { appointmentStatuses } from "@/config/site";
import { updateAppointmentStatus } from "@/actions/admin";
import { useAdminAction } from "./ActionButton";
import { smallInput } from "./ui";

export function StatusSelect({ id, status }: { id: string; status: string }) {
  const { pending, run } = useAdminAction();
  return (
    <select
      aria-label="Appointment status"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => run(() => updateAppointmentStatus(id, e.target.value))}
      className={`${smallInput} capitalize`}
    >
      {appointmentStatuses.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
