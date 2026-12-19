// Formdan ve API'den gelen ham verileri doğrular.
import type { EventInput, Failure, RegistrationInput, Result } from "./types";

// Doğrulanmamış veri: alanların varlığı ve tipi henüz bilinmez.
export type RawInput = Record<string, unknown>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DESCRIPTION_MAX_LENGTH = 500;

export function validateEvent(
  raw: RawInput,
  today: string = todayString(),
): Result<EventInput> {
  const title = toText(raw.title);
  const date = toText(raw.date);
  const location = toText(raw.location);
  const capacity = toNumber(raw.capacity);
  // Formlar satır sonlarını CRLF gönderir; JSON ile aynı sayılması için LF'ye çevrilir.
  const description = toText(raw.description).replace(/\r\n?/g, "\n");
  const errors: string[] = [];

  if (title === "") errors.push("Başlık boş olamaz.");
  if (!isValidDate(date)) {
    errors.push("Geçerli bir tarih girin.");
  } else if (date < today) {
    errors.push("Etkinlik tarihi bugünden önce olamaz.");
  }
  if (location === "") errors.push("Yer boş olamaz.");
  if (!Number.isSafeInteger(capacity) || capacity < 1) {
    errors.push("Kontenjan 1 veya daha büyük bir tam sayı olmalı.");
  }
  // Emoji gibi karakterler tek karakter sayılsın diye kod noktası sayılır.
  if ([...description].length > DESCRIPTION_MAX_LENGTH) {
    errors.push("Açıklama en fazla 500 karakter olabilir.");
  }

  if (errors.length > 0) return invalid(errors);
  return { ok: true, value: { title, date, location, capacity, description } };
}

export function validateRegistration(raw: RawInput): Result<RegistrationInput> {
  const fullName = toText(raw.fullName);
  const email = toText(raw.email);
  const errors: string[] = [];

  if (fullName === "") errors.push("Ad soyad boş olamaz.");
  if (email === "") {
    errors.push("E-posta boş olamaz.");
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push("Geçerli bir e-posta adresi girin.");
  }

  if (errors.length > 0) return invalid(errors);
  return { ok: true, value: { fullName, email } };
}

function invalid(errors: string[]): Failure {
  return { ok: false, reason: "invalid", errors };
}

function toText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// Formlar sayıyı metin ("25"), API ise sayı (25) olarak gönderir.
function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  const text = toText(value);
  return text === "" ? NaN : Number(text);
}

// Bugünün tarihini "YYYY-MM-DD" biçiminde verir (uygulamanın saat dilimi).
function todayString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// "2026-02-30" gibi takvimde olmayan günleri de reddeder.
function isValidDate(text: string): boolean {
  if (!DATE_PATTERN.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}
