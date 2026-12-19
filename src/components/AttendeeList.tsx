// Katılımcı tablosu: her satırda check-in butonu veya check-in saati bulunur.
import { checkInAction } from "@/app/actions";
import { formatTime } from "@/lib/format";
import type { Registration } from "@/lib/types";

export function AttendeeList({
  registrations,
}: {
  registrations: Registration[];
}) {
  if (registrations.length === 0) {
    return <p className="empty-state">Henüz kayıtlı katılımcı yok.</p>;
  }

  return (
    <div
      className="table-wrapper"
      role="region"
      aria-label="Katılımcılar"
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            <th>Ad soyad</th>
            <th>E-posta</th>
            <th>Check-in</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id}>
              <td>{registration.fullName}</td>
              <td>{registration.email}</td>
              <td>
                <CheckInCell registration={registration} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckInCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt) {
    return (
      <span className="badge badge-success">{formatTime(checkedInAt)}</span>
    );
  }

  return (
    <form action={checkInAction.bind(null, eventId, id)}>
      <button className="button button-small">Check-in yap</button>
    </form>
  );
}
