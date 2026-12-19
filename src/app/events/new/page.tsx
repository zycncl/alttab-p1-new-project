// Yeni etkinlik oluşturma sayfası.
import Link from "next/link";
import { EventForm } from "@/components/EventForm";

export default function NewEventPage() {
  return (
    <>
      <div className="page-header">
        <Link href="/" className="back-link">
          ← Tüm etkinlikler
        </Link>
        <h1>Yeni etkinlik</h1>
      </div>
      <EventForm />
    </>
  );
}
