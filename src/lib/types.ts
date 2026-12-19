// Uygulamanın ortak veri tipleri.

export interface Event {
  id: number;
  title: string;
  date: string; // "2026-05-20" biçiminde
  location: string;
  capacity: number;
  description: string; // boş olabilir
  createdAt: string;
}

export interface EventWithCount extends Event {
  registeredCount: number;
}

export interface Registration {
  id: number;
  eventId: number;
  fullName: string;
  email: string;
  checkedInAt: string | null; // null ise henüz check-in yapılmamıştır
  createdAt: string;
}

export interface EventSummary {
  registered: number;
  checkedIn: number;
  available: number;
}

export interface EventDetail {
  event: Event;
  registrations: Registration[];
  summary: EventSummary;
}

// Yeni kayıt oluştururken kullanıcıdan alınan, doğrulanmış bilgiler.
export type EventInput = Pick<
  Event,
  "title" | "date" | "location" | "capacity" | "description"
>;
export type RegistrationInput = Pick<Registration, "fullName" | "email">;

// Başarısız olabilen işlemlerin sonucu: ya bir değer ya da hata mesajları.
export type Result<T> = { ok: true; value: T } | Failure;

export interface Failure {
  ok: false;
  reason: "invalid" | "not_found" | "conflict";
  errors: string[];
}
