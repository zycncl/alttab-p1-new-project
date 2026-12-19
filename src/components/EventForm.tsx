// Etkinlik oluşturma formu. Hataları gösterebilmek için tarayıcıda çalışır.
"use client";

import { useActionState } from "react";
import { createEventAction } from "@/app/actions";
import { FormErrors } from "./FormErrors";

export function EventForm() {
  const [state, formAction, isPending] = useActionState(createEventAction, {
    errors: [],
    values: {},
  });

  return (
    <form action={formAction} className="form" noValidate>
      <label>
        Başlık
        <input name="title" defaultValue={state.values.title} />
      </label>
      <label>
        Tarih
        <input name="date" type="date" defaultValue={state.values.date} />
      </label>
      <label>
        Yer
        <input name="location" defaultValue={state.values.location} />
      </label>
      <label>
        Kontenjan
        <input
          name="capacity"
          type="number"
          defaultValue={state.values.capacity}
        />
      </label>
      <label>
        Açıklama (isteğe bağlı)
        <textarea
          name="description"
          rows={4}
          defaultValue={state.values.description}
        />
      </label>
      <button className="button" disabled={isPending}>
        Etkinliği oluştur
      </button>
      <FormErrors errors={state.errors} />
    </form>
  );
}
