// Etkinlik detayı: bilgiler, özet kartı, kayıt formu ve katılımcı listesi.
import { notFound } from "next/navigation";
import { AttendeeList } from "@/components/AttendeeList";
import { RegistrationForm } from "@/components/RegistrationForm";
import { SummaryCard } from "@/components/SummaryCard";
import { formatDate } from "@/lib/format";
import { getEventDetail } from "@/lib/services";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const detail = getEventDetail(Number(id));
  if (!detail.ok) notFound();

  const { event, registrations, summary } = detail.value;

  return (
    <>
      <h1>{event.title}</h1>
      <p className="muted">
        {formatDate(event.date)} · {event.location} · Kontenjan:{" "}
        {event.capacity}
      </p>
      {event.description && (
        <p className="event-description">{event.description}</p>
      )}
      <SummaryCard summary={summary} />

      <h2>Katılımcı kaydı</h2>
      {summary.available > 0 ? (
        <RegistrationForm eventId={event.id} />
      ) : (
        <p className="notice">
          Bu etkinliğin kontenjanı doldu, yeni kayıt alınamıyor.
        </p>
      )}

      <h2>Katılımcılar</h2>
      <AttendeeList registrations={registrations} />
    </>
  );
}
