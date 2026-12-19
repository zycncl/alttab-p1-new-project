# Etkinlik Kayıt

Etkinlik oluşturmak, etkinliklere katılımcı kaydetmek ve etkinlik günü check-in yapmak için küçük bir Next.js uygulaması. Eğitimlerde örnek proje olarak kullanılır.

## Kurulum

Node.js 26 gerekir (`nvm` kullanıyorsanız: `nvm install`).

```bash
npm install
npm run seed
npm run dev
```

Uygulama `http://localhost:3000` adresinde açılır. `npm run seed` **mevcut verileri siler** ve uydurma örnek veriler yükler.

## Komutlar

| Komut                          | Ne yapar                             |
| ------------------------------ | ------------------------------------ |
| `npm run dev`                  | Geliştirme sunucusunu başlatır       |
| `npm run build` ve `npm start` | Üretim derlemesi yapar ve çalıştırır |
| `npm run seed`                 | Örnek veriyi yükler                  |
| `npm test`                     | Testleri çalıştırır                  |
| `npm run lint`                 | ESLint ile kodu denetler             |
| `npm run typecheck`            | TypeScript tiplerini denetler        |
| `npm run format`               | Kodu Prettier ile biçimlendirir      |

## Klasör yapısı

```
src/app/          Sayfalar, Server Actions (actions.ts) ve JSON API (api/)
src/components/   Formlar, katılımcı listesi ve özet kartı
src/lib/
  validation.ts   Form ve API doğrulamaları
  services.ts     İş kuralları (kontenjan, check-in)
  repository.ts   Tüm SQL sorguları
  db.ts           Veritabanı bağlantısı ve tablolar
  types.ts        Ortak tipler
  format.ts       Tarih ve saat gösterimi
  http.ts         API yanıt yardımcıları
scripts/seed.ts   Örnek veri
tests/            Testler
```

Bir istek şu yolu izler: **sayfa, form veya API → `services.ts` → `repository.ts` → SQLite**. `services.ts`, gelen bilgileri `validation.ts` ile denetler.

## API

| Uç nokta                                | Ne yapar                       |
| --------------------------------------- | ------------------------------ |
| `GET /api/events`                       | Etkinlikleri listeler          |
| `POST /api/events`                      | Etkinlik oluşturur             |
| `GET /api/events/[id]`                  | Etkinlik, katılımcılar ve özet |
| `POST /api/events/[id]/registrations`   | Katılımcı kaydeder             |
| `POST /api/registrations/[id]/check-in` | Check-in yapar                 |

Hatalar `{ "errors": ["..."] }` biçiminde döner.

## Veritabanı

Veriler `data/app.db` dosyasında tutulur. Farklı bir dosya için `DATABASE_PATH` ortam değişkenini ayarlayın.

Tablolar ilk bağlantıda oluşturulur. Sonradan eklenen kolonlar (ör. `events.description`) eski veritabanı dosyalarına da ilk bağlantıda otomatik eklenir; mevcut veriler korunur.
