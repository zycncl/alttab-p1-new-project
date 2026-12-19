// İş kuralları: etkinlik oluşturma, kontenjan kontrolü, check-in ve kayıt iptali.
import * as repository from "./repository";
import type {
  Event,
  EventDetail,
  EventSummary,
  EventWithCount,
  Failure,
  Registration,
  Result,
} from "./types";
import {
  validateEvent,
  validateRegistration,
  type RawInput,
} from "./validation";

export function listEvents(): EventWithCount[] {
  return repository.findAllEvents();
}

export function getEventDetail(eventId: number): Result<EventDetail> {
  const event = repository.findEventById(eventId);
  if (!event) return notFound("Etkinlik bulunamadı.");

  const registrations = repository.findRegistrationsByEventId(eventId);
  const summary = summarize(event, registrations);
  return { ok: true, value: { event, registrations, summary } };
}

export function createEvent(raw: RawInput): Result<Event> {
  const validation = validateEvent(raw);
  if (!validation.ok) return validation;

  return { ok: true, value: repository.insertEvent(validation.value) };
}

export function registerAttendee(
  eventId: number,
  raw: RawInput,
): Result<Registration> {
  const detail = getEventDetail(eventId);
  if (!detail.ok) return detail;

  const validation = validateRegistration(raw);
  if (!validation.ok) return validation;

  if (detail.value.summary.available === 0)
    return conflict("Bu etkinliğin kontenjanı doldu, yeni kayıt alınamıyor.");

  const registration = repository.insertRegistration(eventId, validation.value);
  return { ok: true, value: registration };
}

export function checkIn(registrationId: number): Result<Registration> {
  const registration = repository.findRegistrationById(registrationId);
  if (!registration) return notFound("Kayıt bulunamadı.");
  if (registration.checkedInAt) return conflict("Check-in zaten yapılmış.");

  return { ok: true, value: repository.markCheckedIn(registrationId) };
}

export function cancelRegistration(
  registrationId: number,
): Result<Registration> {
  const registration = repository.findRegistrationById(registrationId);
  if (!registration) return notFound("Kayıt bulunamadı.");
  if (registration.checkedInAt) {
    return conflict("Check-in yapılmış kayıt iptal edilemez.");
  }

  repository.deleteRegistration(registrationId);
  return { ok: true, value: registration };
}

function summarize(event: Event, registrations: Registration[]): EventSummary {
  return {
    registered: registrations.length,
    checkedIn: registrations.filter((item) => item.checkedInAt).length,
    available: event.capacity - registrations.length,
  };
}

function notFound(message: string): Failure {
  return { ok: false, reason: "not_found", errors: [message] };
}

function conflict(message: string): Failure {
  return { ok: false, reason: "conflict", errors: [message] };
}
