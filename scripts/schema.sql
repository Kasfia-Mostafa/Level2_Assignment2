CREATE TABLE IF NOT EXISTS users (
 id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'attendee' CHECK(role IN ('attendee','organizer')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS events (
 id SERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL,
 date TIMESTAMPTZ NOT NULL, location TEXT NOT NULL,
 total_seats INTEGER NOT NULL CHECK(total_seats>0),
 available_seats INTEGER NOT NULL CHECK(available_seats>=0 AND available_seats<=total_seats),
 price NUMERIC(12,2) NOT NULL CHECK(price>=0), organizer_id INTEGER NOT NULL REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS bookings (
 id SERIAL PRIMARY KEY, event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
 attendee_id INTEGER NOT NULL REFERENCES users(id), tickets_booked INTEGER NOT NULL CHECK(tickets_booked>0),
 total_price NUMERIC(24,2) NOT NULL CHECK(total_price>=0),
 status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bookings_event_idx ON bookings(event_id);
CREATE INDEX IF NOT EXISTS bookings_attendee_idx ON bookings(attendee_id,created_at DESC);
CREATE OR REPLACE FUNCTION refresh_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END; $$;
CREATE OR REPLACE TRIGGER users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION refresh_updated_at();
CREATE OR REPLACE TRIGGER events_updated BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION refresh_updated_at();
CREATE OR REPLACE TRIGGER bookings_updated BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION refresh_updated_at();
