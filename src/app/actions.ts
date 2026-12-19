// Formların çağırdığı Server Actions. Kurallar lib/services.ts içindedir.
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  cancelRegistration,
  checkIn,
  createEvent,
  registerAttendee,
} from "@/lib/services";

export interface FormState {
  errors: string[];
  values: Record<string, string>; // hata olunca formda korunacak değerler
}

export async function createEventAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData);
  const result = createEvent(values);
  if (!result.ok) return { errors: result.errors, values };

  revalidatePath("/");
  redirect(`/events/${result.value.id}`);
}

export async function registerAttendeeAction(
  eventId: number,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData);
  const result = registerAttendee(eventId, values);
  if (!result.ok) return { errors: result.errors, values };

  revalidatePath(`/events/${eventId}`);
  return { errors: [], values: {} };
}

export async function checkInAction(
  eventId: number,
  registrationId: number,
): Promise<void> {
  checkIn(registrationId);
  revalidatePath(`/events/${eventId}`);
}

export async function cancelRegistrationAction(
  eventId: number,
  registrationId: number,
): Promise<void> {
  cancelRegistration(registrationId);
  revalidatePath(`/events/${eventId}`);
}

function readValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  formData.forEach((value, name) => {
    if (typeof value === "string") values[name] = value;
  });
  return values;
}
