## Olive Bloom Admin

Vite + React admin console for managing the Olive Bloom catalog, categories, orders, uploads, and users.

### Stack

- React 19 + TypeScript (strict)
- Vite dev server
- Tailwind + Native component tokens matching Olive Bloom palette
- React Query + Axios for API data
- React Hook Form + Zod validations

### Prerequisites

- Node.js 20+
- Backend API running on `http://localhost:4000`

### Setup

```bash
cd admin
cp .env.example .env
npm install
npm run dev  # http://localhost:5173
```

Additional scripts:

- `npm run build` – production bundle
- `npm run preview` – preview build locally
- `npm run lint` – ESLint with TypeScript rules

### Environment

`VITE_API_URL` controls the backend base URL (defaults to `http://localhost:4000/api`). Update `.env` when deploying.

### Features

- JWT login (stores access + refresh tokens in `localStorage`)
- Product listing with search, create/edit form, and presigned S3 uploads for thumbnail/gallery
- Category CRUD
- Order dashboard with payment & delivery status updates
- Read-only user directory

### S3 Upload Flow

1. Admin requests `POST /upload/presign` with `{ key, contentType }`
2. The returned `url` is used for a direct `PUT` to S3
3. The `publicUrl` from the presign response is stored in products for preview

Ensure the backend `.env` AWS credentials and CORS are configured as documented.

### Testing Notes

- Use the Postman collection in `../docs/olive-bloom.postman_collection.json` to seed base data (categories/products)
- Seed an admin user via the backend instructions before logging in
- After uploading imagery, CloudFront/S3 caching may require invalidation in production

### Design Tokens

- `brand.pink = #FAD7E0`
- `brand.rose = #F8A8BC`
- `brand.ink = #222`
- `brand.bg = #F7F7F8`

The Tailwind config exposes utility classes (`card`, `btn`, `btn-primary`, `btn-secondary`, `input`) reused across layouts.
