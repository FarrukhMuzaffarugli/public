# Olive Bloom Monorepo

Full-stack cosmetics marketplace inspired by Olive Young. The repo contains three applications:

- `backend/` – Express + TypeScript REST API with MongoDB, JWT auth, and AWS S3 uploads
- `admin/` – Vite React admin console (Tailwind, React Query, Zod forms)
- `mobile/` – React Native 0.74 Android-first client using NativeWind and Redux Toolkit

### Prerequisites

- Node.js 20+
- MongoDB 7+
- Java 17 + Android SDK (for the mobile app)
- AWS S3 bucket + CloudFront distribution if using presigned uploads in production

### Quick start

```bash
# Backend API
cd backend
cp .env.example .env
npm install
npm run dev

# Admin console
cd admin
cp .env.example .env
npm install
npm run dev

# Mobile app (Metro + Android)
cd mobile
cp .env.example .env
npm install
npm start
npm run android
```

### Documentation & Assets

- Postman collection: `docs/olive-bloom.postman_collection.json`
- Placeholder screenshots: `docs/screenshots/`
- Detailed READMEs: `backend/README.md`, `admin/README.md`, `mobile/README.md`

### Brand Tokens

```
brand.pink = #FAD7E0
brand.rose = #F8A8BC
brand.ink  = #222222
brand.bg   = #F7F7F8
```

All apps share rounded 2xl cards, airy spacing, and minimal UI to evoke Olive Bloom's identity.

### Documented Enhancements

- Axios refresh token interceptor for admin & mobile clients
- Address CRUD + default toggles once `/auth/me` wiring is complete
- Cart-to-order flow from the mobile app targeting `POST /orders`
- Brand landing pages, category filters, and sale countdown timers across surfaces