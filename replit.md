# AL-RISALA Restoran Menüsü

Restoran için QR kod bazlı dijital menü ve yönetim sistemi. Müşteriler masa QR koduyla menüye erişir; garsonlar ve yöneticiler ayrı paneller üzerinden siparişleri, çağrıları ve menüyü yönetir.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API sunucusunu çalıştır (port 5000)
- `pnpm --filter @workspace/restoran-menu run dev` — Frontend'i çalıştır
- `pnpm run typecheck` — Tüm paketlerde typecheck
- `pnpm run build` — Typecheck + build
- `pnpm --filter @workspace/api-spec run codegen` — OpenAPI'dan hook ve Zod şemaları üret
- `pnpm --filter @workspace/db run push` — DB şema değişikliklerini uygula (sadece dev)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS + Framer Motion
- API: Express 5 + Multer (resim yükleme)
- DB: PostgreSQL + Drizzle ORM (ileride)
- Şu an: in-memory store (`artifacts/api-server/src/lib/store.ts`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Routing: Wouter
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/restoran-menu/` — React frontend (menü, garson, admin sayfaları)
- `artifacts/api-server/src/routes/index.ts` — Tüm API endpoint'leri
- `artifacts/api-server/src/lib/store.ts` — In-memory veri modeli ve başlangıç verisi
- `artifacts/restoran-menu/public/images/` — Yemek görselleri
- `lib/api-spec/openapi.yaml` — OpenAPI spec (codegen için)

## Architecture decisions

- Şu an veri in-memory store'da tutulur; sunucu yeniden başlayınca sıfırlanır. DB entegrasyonu sonraki adım.
- Auth: basit PIN tabanlı (admin: API'dan login, garson: hardcoded 1234). Gerçek auth ileride.
- Resim yükleme: multer ile disk'e kaydedilir (`artifacts/restoran-menu/public/images/`).
- Müşteri erişimi yalnızca QR kod parametresiyle (`?qr=true`), sessionStorage'a kaydedilir.

## Product

- `/` — Personel giriş sayfası (Garson Paneli / Yönetici Paneli)
- `/masa/:tableId?qr=true` — Müşteri menüsü (4 dil: TR, EN, Oromoca, Amharca)
- `/garson` — Garson paneli: garson çağrıları + aktif siparişler, ses bildirimi
- `/admin` — Admin paneli: Dashboard, Menü yönetimi, Kategoriler, Masa yönetimi, QR kod üretme

## User preferences

_Kullanıcı tercihleri eklendikçe buraya eklenecek._

## Gotchas

- `multer` paketi `@workspace/api-server` bağımlılıklarında olmalı (catalog'da yok, direkt versiyon).
- API sunucusu ve frontend ayrı workflow'larda çalışır; ikisi de açık olmalı.
- Resim yükleme endpoint'i `artifacts/restoran-menu/public/images/` klasörüne yazar; frontend ve API aynı makine üzerinde olduğu için çalışır.
- Admin PIN: API `/api/auth/login` üzerinden alınır. Garson PIN: hardcoded `1234`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
