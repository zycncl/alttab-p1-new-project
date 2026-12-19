// Veritabanını boşaltıp uydurma örnek verilerle doldurur: npm run seed
import { closeDb } from "@/lib/db";
import { clearAllData } from "@/lib/repository";
import { checkIn, createEvent, registerAttendee } from "@/lib/services";
import type { Result } from "@/lib/types";

const EVENTS = [
  {
    title: "Yapay Zeka Atölyesi",
    inDays: 0,
    location: "İstanbul",
    capacity: 20,
    description:
      "Üretken yapay zeka araçlarıyla uygulamalı bir gün. Bilgisayarınızı getirmeyi unutmayın.",
    registered: 12,
    checkedIn: 5,
  },
  {
    title: "Web Geliştirme Buluşması",
    inDays: 7,
    location: "Ankara",
    capacity: 10,
    registered: 10,
    checkedIn: 0,
  },
  {
    title: "Veri Bilimi Semineri",
    inDays: 14,
    location: "İzmir",
    capacity: 30,
    description:
      "Veri temizleme ve görselleştirme üzerine örnek vaka çalışmaları.",
    registered: 11,
    checkedIn: 0,
  },
  {
    title: "Açık Kaynak Günü",
    inDays: 21,
    location: "Bursa",
    capacity: 40,
    registered: 7,
    checkedIn: 0,
  },
  {
    title: "Mobil Uygulama Kampı",
    inDays: 30,
    location: "Eskişehir",
    capacity: 25,
    registered: 0,
    checkedIn: 0,
  },
];

const FIRST_NAMES = [
  "Ayşe",
  "Mehmet",
  "Zeynep",
  "Emre",
  "Elif",
  "Can",
  "Derya",
  "Burak",
];
const LAST_NAMES = ["Örnekoğlu", "Denemeci", "Taslakçı", "Kurmaca", "Misalli"];

// Her sıra numarası için farklı bir ad soyad üretir (8 x 5 = 40 kişi).
function createAttendee(index: number) {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
  const lastName = LAST_NAMES[Math.floor(index / FIRST_NAMES.length)];
  return {
    fullName: `${firstName} ${lastName}`,
    email: `katilimci${index + 1}@example.com`,
  };
}

function dateAfterDays(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Örnek veri kurallara uymuyorsa betiği hatayla durdurur.
function unwrap<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(result.errors.join(" "));
  return result.value;
}

function seed() {
  clearAllData();
  let attendeeCount = 0;

  for (const { inDays, registered, checkedIn, ...fields } of EVENTS) {
    const event = unwrap(
      createEvent({ ...fields, date: dateAfterDays(inDays) }),
    );

    for (let i = 0; i < registered; i++) {
      const attendee = createAttendee(attendeeCount++);
      const registration = unwrap(registerAttendee(event.id, attendee));
      if (i < checkedIn) unwrap(checkIn(registration.id));
    }
  }

  closeDb();
  console.log(`${EVENTS.length} etkinlik ve ${attendeeCount} kayıt yüklendi.`);
}

seed();
