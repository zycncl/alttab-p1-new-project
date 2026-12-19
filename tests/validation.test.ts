// Doğrulama kurallarının testleri.
import { describe, expect, test } from "vitest";
import { validateEvent, validateRegistration } from "@/lib/validation";
import { validAttendee, validEvent } from "./helpers";

const CAPACITY_ERROR = "Kontenjan 1 veya daha büyük bir tam sayı olmalı.";
const PAST_DATE_ERROR = "Etkinlik tarihi bugünden önce olamaz.";
const DESCRIPTION_ERROR = "Açıklama en fazla 500 karakter olabilir.";
// Testler gerçek bugüne bağlı kalmasın diye sabit bir "bugün" kullanılır.
const TODAY = "2030-01-15";

function eventErrors(fields: Record<string, unknown>): string[] {
  const result = validateEvent({ ...validEvent, ...fields }, TODAY);
  return result.ok ? [] : result.errors;
}

function registrationErrors(fields: Record<string, unknown>): string[] {
  const result = validateRegistration({ ...validAttendee, ...fields });
  return result.ok ? [] : result.errors;
}

describe("etkinlik doğrulama", () => {
  test("geçerli etkinlik kabul edilir", () => {
    expect(validateEvent(validEvent, TODAY)).toEqual({
      ok: true,
      value: { ...validEvent, description: "" },
    });
  });

  test("açıklama girilirse boşlukları silinerek kabul edilir", () => {
    const result = validateEvent(
      { ...validEvent, description: "  Tanıtım  " },
      TODAY,
    );
    expect(result).toMatchObject({
      ok: true,
      value: { description: "Tanıtım" },
    });
  });

  test("500 karakterlik açıklama kabul edilir", () => {
    expect(eventErrors({ description: "a".repeat(500) })).toEqual([]);
  });

  test("formdan gelen CRLF satır sonu tek karakter sayılır ve LF'ye çevrilir", () => {
    const description = `${"a".repeat(249)}\r\n${"b".repeat(250)}`;
    const result = validateEvent({ ...validEvent, description }, TODAY);
    expect(result).toMatchObject({
      ok: true,
      value: { description: description.replace("\r\n", "\n") },
    });
  });

  test("emoji tek karakter sayılır", () => {
    expect(eventErrors({ description: "🎉".repeat(500) })).toEqual([]);
  });

  test("500 karakterden uzun açıklama reddedilir", () => {
    expect(eventErrors({ description: "a".repeat(501) })).toEqual([
      DESCRIPTION_ERROR,
    ]);
  });

  test("formdan metin olarak gelen kontenjan sayıya çevrilir", () => {
    const result = validateEvent({ ...validEvent, capacity: "25" });
    expect(result).toMatchObject({ ok: true, value: { capacity: 25 } });
  });

  test("başlığın başındaki ve sonundaki boşluklar silinir", () => {
    const result = validateEvent({ ...validEvent, title: "  Atölye  " });
    expect(result).toMatchObject({ ok: true, value: { title: "Atölye" } });
  });

  test.each(["", "   ", undefined])("boş başlık reddedilir: %j", (title) => {
    expect(eventErrors({ title })).toEqual(["Başlık boş olamaz."]);
  });

  test("boş yer reddedilir", () => {
    expect(eventErrors({ location: "" })).toEqual(["Yer boş olamaz."]);
  });

  test.each(["", "yarın", "2030-13-01", "2030-02-30"])(
    "geçersiz tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual(["Geçerli bir tarih girin."]);
    },
  );

  test("bugünden önceki tarih reddedilir", () => {
    expect(eventErrors({ date: "2030-01-14" })).toEqual([PAST_DATE_ERROR]);
  });

  test("bugünün tarihi kabul edilir", () => {
    expect(eventErrors({ date: TODAY })).toEqual([]);
  });

  test("gelecek tarih kabul edilir", () => {
    expect(eventErrors({ date: "2030-01-16" })).toEqual([]);
  });

  test("kontenjan 1 olabilir", () => {
    expect(eventErrors({ capacity: 1 })).toEqual([]);
  });

  test.each([0, -5, 2.5, "", "çok", null])(
    "geçersiz kontenjan reddedilir: %j",
    (capacity) => {
      expect(eventErrors({ capacity })).toEqual([CAPACITY_ERROR]);
    },
  );

  test("birden fazla hata birlikte döner", () => {
    expect(eventErrors({ title: "", capacity: 0 })).toEqual([
      "Başlık boş olamaz.",
      CAPACITY_ERROR,
    ]);
  });
});

describe("katılımcı doğrulama", () => {
  test("geçerli katılımcı kabul edilir", () => {
    expect(validateRegistration(validAttendee)).toEqual({
      ok: true,
      value: validAttendee,
    });
  });

  test("boş ad soyad reddedilir", () => {
    expect(registrationErrors({ fullName: " " })).toEqual([
      "Ad soyad boş olamaz.",
    ]);
  });

  test("boş e-posta reddedilir", () => {
    expect(registrationErrors({ email: "" })).toEqual(["E-posta boş olamaz."]);
  });

  test.each(["deneme", "deneme@", "@example.com", "a b@example.com"])(
    "biçimi hatalı e-posta reddedilir: %j",
    (email) => {
      expect(registrationErrors({ email })).toEqual([
        "Geçerli bir e-posta adresi girin.",
      ]);
    },
  );
});
