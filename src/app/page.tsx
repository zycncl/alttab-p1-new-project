// Ana sayfa: tarihe göre sıralı etkinlik listesi.
import Link from "next/link";
import { connection } from "next/server";
import { formatDate } from "@/lib/format";
import { listEvents } from "@/lib/services";

export default async function HomePage() {
  await connection(); // sayfa derlemede değil, her istekte güncel veriyle üretilsin
  const events = listEvents();

  return (
    <>
      <div className="page-header">
        <h1>Etkinlikler</h1>
        <p className="muted">
          Tarihe göre sıralı etkinlikler ve doluluk durumu.
        </p>
      </div>
      {events.length === 0 ? (
        <p className="empty-state">Henüz etkinlik yok.</p>
      ) : (
        <div
          className="table-wrapper"
          role="region"
          aria-label="Etkinlikler"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th>Başlık</th>
                <th>Tarih</th>
                <th>Yer</th>
                <th>Kayıtlı / Kontenjan</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <Link href={`/events/${event.id}`}>{event.title}</Link>
                  </td>
                  <td>{formatDate(event.date)}</td>
                  <td>{event.location}</td>
                  <td>
                    <CapacityMeter
                      registered={event.registeredCount}
                      capacity={event.capacity}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function CapacityMeter({
  registered,
  capacity,
}: {
  registered: number;
  capacity: number;
}) {
  const isFull = registered >= capacity;
  const percent = Math.min(100, Math.round((registered / capacity) * 100));

  return (
    <div className={isFull ? "capacity capacity-full" : "capacity"}>
      <span className="capacity-label">
        {registered} / {capacity}
        {isFull && <span className="badge badge-full">Dolu</span>}
      </span>
      <span className="capacity-bar" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </span>
    </div>
  );
}
