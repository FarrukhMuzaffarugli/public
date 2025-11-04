## Olive Bloom Backend

Node.js + Express + MongoDB API for the Olive Bloom e-commerce platform. Provides authentication, catalog, cart, and order management along with AWS S3 presigned uploads.

### Stack

- Node.js 20 / TypeScript 5
- Express 4 with Zod validation
- MongoDB 7 via Mongoose 8
- JWT auth (access + refresh tokens stored in MongoDB)
- AWS S3 presign + CloudFront friendly URL helper

### Prerequisites

- Node.js 20+
- MongoDB 7+ running locally (`mongodb://127.0.0.1:27017/olive` by default)

### Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
# API served at http://localhost:4000/api
```

Build & production start:

```bash
npm run build
npm start
```

Lint & format:

```bash
npm run lint
npm run format
```

### Key Environment Variables

- `MONGO_URI`: MongoDB connection string
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`: secrets for tokens (minimum 16 chars)
- `AWS_*`, `CLOUDFRONT_DOMAIN`: S3 + CDN configuration for assets
- `CORS_ORIGINS`: comma separated list of allowed origins (e.g. admin + mobile dev servers)

### API Overview

- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`
- `GET /products`, `GET /products/:id`, `POST|PUT|DELETE /products` (admin)
- `GET /categories`, `POST /categories`, `DELETE /categories/:id` (admin)
- `GET /cart`, `POST /cart/add`, `POST /cart/remove`
- `POST /orders`, `GET /orders/me`, `GET /orders`, `PUT /orders/:id` (admin)
- `POST /upload/presign` (admin S3 PUT helper)
- `GET /users` (admin overview)

Refer to `../docs/olive-bloom.postman_collection.json` for ready-to-run Postman examples.

### S3 CORS Example

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "POST", "GET"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

### Seed an Admin User

Use the Mongo shell or a small script to insert a user with a bcrypt hashed password. Example using Node inside the project (after `npm run build` or by running with `ts-node`):

```javascript
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserModel } from '../dist/models/User';

await mongoose.connect(process.env.MONGO_URI!);
const password = await bcrypt.hash('changeMe123!', 10);
await UserModel.create({
  user_id: '01HJ000ADMIN',
  name: 'Admin',
  email: 'admin@example.com',
  password,
  roles: ['admin'],
});
```

### Notes

- JWT refresh tokens are stored in the `Token` collection and validated on introspection.
- `cdnUrl` helper automatically swaps S3 paths for CloudFront public URLs when `CLOUDFRONT_DOMAIN` is set.
- Errors bubble through a centralized handler that returns `{ statusCode, message }` bodies.
