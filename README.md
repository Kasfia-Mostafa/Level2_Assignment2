# EventHive API

Event and ticket booking backend built with Node.js 24, Express 5, strict TypeScript, PostgreSQL, bcrypt and JWT. Uses feature-based route/controller/service modules and parameterized SQL without an ORM.

Try the public events endpoint: https://eventhive-jet.vercel.app/api/v1/events

This is a backend API. The root URL (/) returns a JSON 404 response because no homepage is defined. Use the documented /api/v1 endpoints to access the API.

## Setup

1. Install Node.js 22 or 24 and provision PostgreSQL.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and supply your database connection string and a strong JWT secret. Use the database provider's SSL connection URL for hosted PostgreSQL.
4. Run `npm run migrate` to initialize tables, constraints and timestamp triggers.
5. Run `npm run dev`, or `npm run build` followed by `npm start`.

Environment variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (default `7d`), `PORT` (default `3000`). Never commit `.env`.

## API documentation

The complete request bodies, response examples, permissions and error cases are preserved in [the API specification](docs/assignment-specification.md).

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/v1/auth/signup | Public; role defaults to attendee |
| POST | /api/v1/auth/login | Public |
| POST | /api/v1/events | Organizer |
| GET | /api/v1/events?search=keyword | Public; title/description search |
| GET | /api/v1/events/:id | Public; includes organizer |
| PATCH | /api/v1/events/:id | Organizer who owns event |
| DELETE | /api/v1/events/:id | Organizer who owns event |
| POST | /api/v1/bookings | Authenticated; cannot book own event |
| GET | /api/v1/bookings | Authenticated; own bookings |
| PATCH | /api/v1/bookings/:id/cancel | Booking owner |

Protected endpoints accept `Authorization: Bearer <token>` and `Authorization: <token>`.
Success responses contain `success`, `message`, and `data`. Errors contain `success: false`, `message`, and validation `errors` when applicable. Monetary amounts are returned as decimal strings. Lists return newest entries first and an empty array when no records match.

Booking, cancellation, event updates and deletion use transactions and a consistent event-row lock to coordinate seat inventory. Capacity cannot fall below confirmed tickets sold. Prices are calculated with PostgreSQL decimal arithmetic. Cancelled bookings cascade on event deletion; confirmed bookings prevent API deletion.

## Vercel deployment

1. Push this project to your public GitHub repository and import it into Vercel.
2. Provision PostgreSQL on Neon, Supabase or Aiven.
3. Set DATABASE_URL, JWT_SECRET and JWT_EXPIRES_IN in Vercel project environment variables.
4. Run `npm run migrate` with the hosted database connection configured locally before deployment.
5. Deploy. `vercel.json` routes requests to the Express application in `api/index.ts`.

Live deployment URL: https://eventhive-jet.vercel.app/

Public GitHub URL: https://github.com/Kasfia-Mostafa/Level2_Assignment2

## Verification

`npm run typecheck` checks strict TypeScript types. `npm run build` compiles the server. Database integration tests require a configured PostgreSQL database.

Run `npm run test:integration` to exercise all ten endpoints against the configured database, including concurrent booking/cancellation, ownership, capacity changes, historical pricing and cascade deletion. The suite creates unique test accounts and removes its records afterward.
