// Kayıt iptal butonu: gönderilmeden önce onay ister.
"use client";

import { cancelRegistrationAction } from "@/app/actions";

export function CancelRegistrationButton({
  eventId,
  registrationId,
}: {
  eventId: number;
  registrationId: number;
}) {
  return (
    <form
      action={cancelRegistrationAction.bind(null, eventId, registrationId)}
      onSubmit={(event) => {
        if (!window.confirm("Kaydı iptal etmek istediğinize emin misiniz?")) {
          event.preventDefault();
        }
      }}
    >
      <button className="button button-danger">İptal et</button>
    </form>
  );
}
