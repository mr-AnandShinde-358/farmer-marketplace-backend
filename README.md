# 🌾 FarmerConnect — Backend API

> REST API server for the FarmerConnect platform — a farm-to-table marketplace connecting farmers directly with buyers.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-black?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://www.mongodb.com/)

---

## 📌 About

This is the shared backend for all three FarmerConnect clients — the mobile app (farmers & buyers) and the admin panel. It handles authentication, product listings, order management, and user profiles via a strict layered architecture.

**Core USP:** Farm-to-table transparency — every product listing carries the farmer's name, farm location, and harvest date so buyers know exactly where their food comes from.

---

## 🏗️ Architecture

```
src/
├── config/          # DB connection, ImageKit, env config
├── constants/       # Enums, HTTP status codes
├── controllers/     # Request handlers (AuthenticatedRequest pattern)
├── middlewares/     # auth, role-guard, multer, error handler
├── models/          # Mongoose models + Zod schemas
├── routes/          # Express routers (role-separated)
├── services/        # Business logic + aggregation pipelines
├── types/           # Global type augmentation (express, etc.)
└── utils/           # JWT helpers, ApiError, ApiResponse, asyncHandler
```

**Design principles:**
- Strict layer separation: `model → schema → service → controller → route`
- `$lookup` with nested pipelines instead of `populate` for all aggregations
- `AuthenticatedRequest` interface used directly in controller signatures (workaround for Express `RequestHandler` type conflicts)
- `exactOptionalPropertyTypes: true` in tsconfig — conditional spread over explicit `undefined`

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express 4 |
| Language | TypeScript 5 (strict mode) |
| Database | MongoDB Atlas + Mongoose |
| Validation | Zod v4 |
| Auth | JWT (access + refresh tokens) |
| Image Storage | ImageKit |
| File Uploads | Multer (memory storage → base64 → ImageKit) |
| AI Feature | Gemini Vision API (product listing enhancement) |
| Pagination | mongoose-aggregate-paginate-v2 |
| Dev | ts-node + nodemon |

---

## 🔑 Key Architectural Decisions

- **ImageKit:** Originals stored as-is. All transformations (background removal, shadow, upscale) applied via URL parameters at display time — never at upload time.
- **Pagination:** Custom `IProductModel` interface pattern with `mongoose-aggregate-paginate-v2` across all paginated models.
- **Orders:** `pricePerUnit` and `unit` are snapshotted at order creation time (not fetched live from listing).
- **Roles:** `UserRole` enum on the `User` model (`FARMER` | `BUYER` | `ADMIN`). No separate Admin model. `LOGISTICS` role removed.
- **Route ordering:** `/my/listings` registered before `/:id` to prevent param capture.
- **Image uploads:** `Promise.allSettled` over `Promise.all` for partial failure tracking and rollback support.

---

## ✅ Implemented Features

### Auth
- [x] Register (Farmer / Buyer)
- [x] Login with JWT access + refresh tokens
- [x] Logout (refresh token invalidation)
- [x] Role-based middleware guard

### Farmer
- [x] Farmer profile model + `isProfileComplete` flag
- [x] Product listing — create (with multi-image upload via ImageKit)
- [x] Product listing — edit / delete
- [x] My listings (with aggregation pipeline + pagination)

### Buyer
- [x] Buyer profile model
- [x] Browse listings (filter by crop type, price, location)
- [x] Single listing view (with nested farmer/farm detail via `$lookup`)

### Admin
- [x] User management (list, block/unblock)
- [x] Listing moderation

### Orders *(in progress)*
- [ ] Place order
- [ ] Accept / Reject (Farmer)
- [ ] Order history

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 20+
- MongoDB Atlas URI
- ImageKit account (Public Key, Private Key, URL Endpoint)
- Gemini API Key

### Installation

```bash
git clone https://github.com/mr-AnandShinde-358/farmer-marketplace-backend.git
cd farmer-marketplace-backend
npm install
```

### Environment Variables

Create a `.env` file in the root:

```env
PORT=8000
MONGODB_URI=your_mongodb_atlas_uri
DB_NAME=farmerconnect

ACCESS_TOKEN_SECRET=your_access_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRY=7d

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id

GEMINI_API_KEY=your_gemini_api_key
```

### Run

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start
```

---

## 📡 API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/auth/logout` | Authenticated |
| POST | `/api/v1/auth/refresh-token` | Public |
| GET | `/api/v1/listings` | Public |
| GET | `/api/v1/listings/:id` | Public |
| GET | `/api/v1/listings/my/listings` | Farmer |
| POST | `/api/v1/listings` | Farmer |
| PATCH | `/api/v1/listings/:id` | Farmer (owner) |
| DELETE | `/api/v1/listings/:id` | Farmer (owner) |
| GET | `/api/v1/admin/users` | Admin |
| PATCH | `/api/v1/admin/users/:id/block` | Admin |

---

## 🚀 Deployment

Deployed on **Render** (or Railway).

> Set all environment variables in the platform dashboard. MongoDB Atlas — whitelist `0.0.0.0/0` for cloud deployment.

---

## 👨‍💻 Author

**Anand Shinde** — Final Year Computer Engineering Student  
[GitHub](https://github.com/mr-AnandShinde-358)
