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

Environment variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (default `7d`), and `PORT` (default `3000`). Never commit `.env`.

Example `.env` configuration (copy `.env.example` and replace the local database URL and placeholder secret with your own values):

```dotenv
DATABASE_URL=postgresql://postgres:password@localhost:5432/eventhive
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
PORT=3000
```

## API documentation

## ðŸŒ API Endpoints Specification (10 Endpoints)

### ðŸ”¹ Authentication Module

#### 1. User Registration
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:** `role` is optional and defaults to `attendee` when omitted. Only `attendee` and `organizer` are accepted.
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure Â· `409` email already registered

#### 2. User Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Error Cases:** `400` validation failure Â· `401` invalid email or password (use the same message for both cases)

---

### ðŸ”¹ Events Module

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
  > ðŸ’¡ **Developer Hint:** Extract `organizer_id` securely from the decoded JWT token (`req.user.id`), never from the request body. Initialize `available_seats = total_seats`.
- **Error Cases:** `400` validation failure Â· `401` missing/invalid token Â· `403` caller is not an organizer

#### 4. Get All Events (With Optional Search Query)
- **Endpoint:** `GET /api/v1/events` (or `GET /api/v1/events?search=TypeScript`)
- **Access:** Public
- **Query Parameters & Rules:**
  - `search` *(optional)*: Case-insensitive partial match (`ILIKE`) on `title` or `description`. When omitted, return all events ordered by `created_at` descending (newest first).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
      }
    ]
  }
  ```
  > ðŸ’¡ An empty result returns `200` with `"data": []`.

#### 5. Get Single Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
  > ðŸ’¡ **Developer Hint:** If you are comfortable with SQL `JOIN`, you can fetch the event and organizer in a single query. Otherwise, query the `events` table first, then query the `users` table by `organizer_id`, and attach the `organizer` object using JavaScript/TypeScript object manipulation.
- **Error Cases:** `400` invalid id Â· `404` event not found

#### 6. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).
- **Request Body:**
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```
  > ðŸ’¡ **Developer Hint:** Only the fields present in the request body should be changed. Build the `SET` part of your `UPDATE` query dynamically from the provided fields, and keep every value parameterized (`$1, $2, ...`). Never insert user input directly into the SQL text.
  >
  > âš ï¸ **Business Rule (Seat Adjustment):** Count the confirmed tickets already sold for the event (the sum of `tickets_booked` for its bookings with status `confirmed`). When `total_seats` is updated, set `available_seats = new_total_seats - sold`. If `total_seats` is not part of the request, `available_seats` stays unchanged. If that value would be negative (the new total is lower than the tickets already sold), reject with `400 Bad Request`.
  >
  > *Example:* an event has 50 seats and 10 are sold. Updating `total_seats` to 60 gives `available_seats = 50`.
  >
  > Changing `price` affects only future bookings. Existing bookings keep their original `total_price`.
- **Success Response (200 OK):** *(the example assumes no tickets have been sold yet)*
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / empty body / `total_seats` below tickets sold Â· `401` Â· `403` not the owner Â· `404` event not found

#### 7. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rule:** Before deleting, check whether the event has any bookings with status `confirmed`. If any exist, prohibit deletion and return `400 Bad Request` to preserve booking history. Otherwise delete the event. Any remaining `cancelled` bookings of that event are removed together with it (cascade delete).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Error Cases:** `400` event has confirmed bookings Â· `401` Â· `403` not the owner Â· `404` event not found

---

### ðŸ”¹ Bookings Module

#### 8. Book Event Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Business Rules:**
  1. Find the event by `event_id`. If not found, return `404 Not Found`.
  2. If the event's `organizer_id` equals `req.user.id`, return `403 Forbidden` (organizers cannot book their own events).
  3. If the event `date` has already passed, return `400 Bad Request`.
  4. Check if `available_seats >= tickets_booked`. If insufficient, return `400 Bad Request` (Sold Out / Insufficient seats).
  5. Calculate `total_price = event.price * tickets_booked`.
  6. Decrement `available_seats` on the event and insert the booking record with status `confirmed`.
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / insufficient seats / event already passed Â· `401` Â· `403` organizer booking own event Â· `404` event not found

#### 9. Get User Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
  > ðŸ’¡ **Developer Hint:** You can populate the nested `event` object using a SQL `JOIN`, or by querying the user's bookings first, fetching the matching events from the `events` table, and structuring the nested `event` object using JavaScript/TypeScript object manipulation. An empty list returns `200` with `"data": []`.
- **Error Cases:** `401` missing/invalid token

#### 10. Cancel Booking
- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rules:**
  1. Find the booking. If it does not exist, return `404 Not Found`. If it exists but `attendee_id` is not `req.user.id`, return `403 Forbidden`.
  2. If the booking status is already `cancelled`, return `409 Conflict`.
  3. If the event `date` has already passed, return `400 Bad Request` (a booking cannot be cancelled after the event has started).
  4. Update the booking status to `cancelled` and add `tickets_booked` back to the event's `available_seats`.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` invalid id / event already passed Â· `401` Â· `403` booking belongs to another user Â· `404` booking not found Â· `409` already cancelled


## ðŸš¨ Response Patterns & HTTP Status Codes

- **Standard Success Response Structure:**
  ```json
  {
    "success": true,
    "message": "Operation description",
    "data": {}
  }
  ```
- **Standard Error Response Structure:**
  ```json
  {
    "success": false,
    "message": "Validation Error",
    "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
  }
  ```
  > Business-rule failures (for example sold out, or deletion blocked) return a clear `message` such as `"Insufficient available seats for this event"`. The `errors` array is optional for them. Never expose stack traces or raw SQL errors.
- **HTTP Status Codes Reference:**
  - `200 OK`: Successful `GET`, `PATCH`, `DELETE` requests.
  - `201 Created`: Successful `POST` request resulting in resource creation.
  - `400 Bad Request`: Zod validation failure, invalid input, sold-out/insufficient seats, booking or cancelling for an event that already passed, `total_seats` lower than tickets sold, or deletion prohibited due to active bookings.
  - `401 Unauthorized`: Missing, expired, or invalid JWT token.
  - `403 Forbidden`: Valid token but insufficient role permissions, an organizer booking their own event, or attempting to access/modify resources owned by another user.
  - `404 Not Found`: Requested resource (`event`, `booking`, `user`) does not exist.
  - `409 Conflict`: Duplicate unique email, or conflicting state (e.g., cancelling an already cancelled booking).
  - `500 Internal Server Error`: Unexpected server or database failure.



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
