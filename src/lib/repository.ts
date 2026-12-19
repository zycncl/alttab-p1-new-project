// Tüm SQL sorguları bu dosyadadır. İş kuralı içermez; yalnızca veri okur ve yazar.
import { getDb } from "./db";
import type {
  Event,
  EventInput,
  EventWithCount,
  Registration,
  RegistrationInput,
} from "./types";

// Tablodaki snake_case sütun adlarını koddaki camelCase adlara çevirir.
const EVENT_COLUMNS = `
  events.id, events.title, events.date, events.location, events.capacity,
  events.description, events.created_at AS createdAt
`;

const REGISTRATION_COLUMNS = `
  id, event_id AS eventId, full_name AS fullName, email,
  checked_in_at AS checkedInAt, created_at AS createdAt
`;

export function findAllEvents(): EventWithCount[] {
  return getDb()
    .prepare(
      `SELECT ${EVENT_COLUMNS}, COUNT(registrations.id) AS registeredCount
       FROM events
       LEFT JOIN registrations ON registrations.event_id = events.id
       GROUP BY events.id
       ORDER BY events.date, events.id`,
    )
    .all() as EventWithCount[];
}

export function findEventById(id: number): Event | undefined {
  return getDb()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM events WHERE id = ?`)
    .get(id) as Event | undefined;
}

export function insertEvent(input: EventInput): Event {
  return getDb()
    .prepare(
      `INSERT INTO events
         (title, date, location, capacity, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       RETURNING ${EVENT_COLUMNS}`,
    )
    .get(
      input.title,
      input.date,
      input.location,
      input.capacity,
      input.description,
      new Date().toISOString(),
    ) as Event;
}

export function findRegistrationsByEventId(eventId: number): Registration[] {
  return getDb()
    .prepare(
      `SELECT ${REGISTRATION_COLUMNS} FROM registrations
       WHERE event_id = ? ORDER BY id`,
    )
    .all(eventId) as Registration[];
}

export function findRegistrationById(id: number): Registration | undefined {
  return getDb()
    .prepare(`SELECT ${REGISTRATION_COLUMNS} FROM registrations WHERE id = ?`)
    .get(id) as Registration | undefined;
}

export function insertRegistration(
  eventId: number,
  input: RegistrationInput,
): Registration {
  return getDb()
    .prepare(
      `INSERT INTO registrations (event_id, full_name, email, created_at)
       VALUES (?, ?, ?, ?)
       RETURNING ${REGISTRATION_COLUMNS}`,
    )
    .get(
      eventId,
      input.fullName,
      input.email,
      new Date().toISOString(),
    ) as Registration;
}

export function markCheckedIn(id: number): Registration {
  return getDb()
    .prepare(
      `UPDATE registrations SET checked_in_at = ? WHERE id = ?
       RETURNING ${REGISTRATION_COLUMNS}`,
    )
    .get(new Date().toISOString(), id) as Registration;
}

export function deleteRegistration(id: number): void {
  getDb().prepare(`DELETE FROM registrations WHERE id = ?`).run(id);
}

// Örnek veri yüklenmeden önce tabloları boşaltır.
export function clearAllData(): void {
  getDb().exec("DELETE FROM registrations; DELETE FROM events;");
}
