# MI International Travels And Tours — Demo Frontend

A premium Umrah travel agency frontend built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, **React Hook Form**, **Zod**, and **Lucide React**.

> **Demonstration only.** Authentication is mocked, and packages, prices, dates, hotels, reviews and availability are sample data. Nothing is sent to a real agency, no payment is collected, and CNIC/passport values are never persisted.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # eslint
```

## Demo accounts

| Role     | Email             | Password   |
| -------- | ----------------- | ---------- |
| Admin    | `admin@gmail.com` | `password` |
| Customer | `client@gmail.com`| `password` |

Both accounts are also available as one-click fill buttons on the sign-in page. Signup creates a customer account that exists for the current browser session only.

## Routes

**Public** — `/`, `/about`, `/gallery`, `/contact`, `/login`, `/signup`

**Customer portal** (requires the customer role) — `/portal`, `/portal/packages`, `/portal/packages/[id]`, `/portal/book/[id]`, `/portal/bookings`, `/portal/profile`

**Admin** (requires the admin role) — `/admin`, `/admin/packages`, `/admin/packages/new`, `/admin/packages/[id]/edit`, `/admin/bookings`, `/admin/customers`

## How the demo store works

- **Session:** only a non-sensitive `AuthUser` is stored under `mi_demo_session_v1`. Demo passwords live in `src/lib/services/auth-service.ts` and are never written to storage.
- **Packages, bookings, customers:** persisted in `localStorage` and shared across the app through `DataProvider`.
- **Sensitive documents:** `createBooking` keeps CNIC/passport in memory, and `toPersistedBooking` strips them before anything reaches storage. Admin screens never read or display them.
- **Cross-tab sync:** `storage` events refresh the demo store in other tabs.

Admin package edits and new packages appear in the customer portal immediately. Booking status changes made by the admin are visible to the customer in their portal.

## Project structure

```
src/
  app/
    (public)/      marketing pages + public layout
    (auth)/        login and signup
    portal/        customer portal (client components)
    admin/         admin dashboard (client components)
  components/      UI, layout, package, booking, admin, gallery, auth
  lib/
    data/          seed packages, bookings, customers, gallery
    services/      auth, package, booking, storage (backend-swap ready)
    providers/     AuthProvider, DataProvider
    store/         external store bridging localStorage into React
    hooks/         client-only helpers
    types.ts       domain models
    constants.ts   site + contact + navigation constants
```

`src/lib/services/*` is deliberately free of React so it can be replaced with API or database calls later.

## Notes for a real launch

- Replace placeholder contact details in `src/lib/constants.ts`.
- Set `NEXT_PUBLIC_SITE_URL` to the production domain for metadata, sitemap and robots.
- Replace `auth-service.ts` with a real authentication provider and move all data to a backend; the demo route guard is presentation only.
- Swap demo photography and verify licensing before publishing.
