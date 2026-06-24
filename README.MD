# Product Browser Backend

A high-performance backend service for browsing a large product catalog (~200,000 products) with category filtering, cursor-based pagination, and snapshot consistency.

## Features

* Browse 200,000+ products ordered by newest first
* Category-based filtering
* Cursor-based pagination
* Snapshot consistency during browsing
* PostgreSQL database with optimized indexes
* Bulk seeding of 200,000 products
* REST API built with Express and TypeScript
* Prisma ORM with PostgreSQL (Neon)

---

## Tech Stack

* Node.js
* TypeScript
* Express.js
* PostgreSQL (Neon)
* Prisma ORM
* Faker.js

---

## Problem Statement

The application allows users to browse a large product catalog while ensuring:

1. Pagination remains fast.
2. Users do not see duplicate products.
3. Users do not miss products while browsing, even when new products are added or existing products are updated.


## Why Cursor Pagination?

Traditional OFFSET pagination:


LIMIT 20 OFFSET 20


can produce duplicate or missing records when new products are inserted between requests.

Example:

1. User loads page 1.
2. New products are inserted.
3. User loads page 2.
4. OFFSET shifts and records are skipped or duplicated.

To avoid this, the application uses cursor pagination based on:

(createdAt DESC, id DESC)

Every page returns a cursor representing the last product seen by the user.

Subsequent requests continue from that cursor instead of using page numbers.

## Snapshot Consistency

When a user starts browsing, the server generates a snapshot timestamp:

{
  "snapshotTime": "2026-06-24T13:18:08.227Z"
}


All subsequent requests include this timestamp.

This ensures the user continues browsing the same logical dataset even if products are inserted or updated after browsing begins.

### Global Product Browsing

@@index([createdAt(sort: Desc), id(sort: Desc)])

Optimizes:

ORDER BY createdAt DESC, id DESC


### Category Browsing

@@index([category, createdAt(sort: Desc), id(sort: Desc)])

Optimizes:


WHERE category = ?
ORDER BY createdAt DESC, id DESC

### Get Products

GET /products

Response:

{
  "products": [...],
  "snapshotTime": "2026-06-24T13:18:08.227Z",
  "nextCursor": {
    "createdAt": "2026-06-24T00:25:30.168Z",
    "id": 47701
  }
}


### Filter by Category

GET /products?category=books

### Cursor Pagination

GET /products?category=books&cursorCreatedAt=2026-06-24T00:25:30.168Z&cursorId=47701

### Continue Browsing Using Snapshot

GET /products
?category=books
&snapshotTime=2026-06-24T13:18:08.227Z
&cursorCreatedAt=2026-06-24T00:25:30.168Z
&cursorId=47701

## Running Locally

### Clone Repository

```bash
git clone <repository-url>
cd product-browser
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create a `.env` file:

```env
DATABASE_URL=<your-neon-postgres-url>
```

### Run Migrations

```bash
npx prisma migrate deploy
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Seed Database

```bash
npm run seed
```

### Start Development Server

```bash
npm run dev
```

Server:

```text
http://localhost:3000
```

## Seeding Strategy

The database is populated with:

```text
200,000 products
```

using batch inserts.

Instead of:

```ts
for (...) {
  await prisma.product.create(...)
}
```

the application uses bulk inserts:

```ts
await prisma.product.createMany({
  data: products
});
```

This significantly reduces database round trips and improves seed performance.


## Testing Performed

* Category filtering
* Cursor pagination across multiple pages
* No duplicate products between pages
* Snapshot consistency
* Empty category results
* Stable ordering using `(createdAt, id)`
* Performance testing on 200,000 records


## Future Improvements

* Request validation using Zod
* Swagger/OpenAPI documentation
* Redis caching
* Additional integration tests using Jest and Supertest
* Generic pagination utility
* Rate limiting and monitoring

## Key Learnings

This project helped deepen my understanding of:

* Database indexing strategies
* Cursor-based pagination
* Pagination consistency under concurrent writes
* Query optimization for large datasets
* Prisma and PostgreSQL performance considerations


