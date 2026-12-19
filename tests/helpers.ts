// Testlerin ortak yardımcıları: geçici veritabanı ve örnek girdiler.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach } from "vitest";
import { closeDb } from "@/lib/db";
import { createEvent, registerAttendee } from "@/lib/services";
import type { Event, Registration, Result } from "@/lib/types";

export const validEvent = {
  title: "Test Etkinliği",
  date: "2030-05-20",
  location: "Ankara",
  capacity: 2,
};

export const validAttendee = {
  fullName: "Deneme Kişisi",
  email: "deneme@example.com",
};

// Her testten önce boş bir veritabanı hazırlar, testten sonra siler.
export function setupTemporaryDatabase() {
  let folder: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "etkinlik-kayit-"));
    process.env.DATABASE_PATH = join(folder, "test.db");
  });

  afterEach(() => {
    closeDb();
    rmSync(folder, { recursive: true });
  });
}

export function addEvent(
  fields: Partial<typeof validEvent & { description: string }> = {},
): Event {
  return unwrap(createEvent({ ...validEvent, ...fields }));
}

export function addAttendee(eventId: number): Registration {
  return unwrap(registerAttendee(eventId, validAttendee));
}

// Başarılı sonucun değerini verir; işlem başarısızsa testi durdurur.
export function unwrap<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(result.errors.join(" "));
  return result.value;
}
