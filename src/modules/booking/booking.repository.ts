import { PoolClient } from "pg";
import { query } from "../../config/db";

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface UserBookingView {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

interface BookingWithEventRow extends BookingRecord {
  event_date: Date;
}

interface UserBookingJoinRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

export const decrementEventSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number
): Promise<void> => {
  await client.query(
    `UPDATE events
     SET available_seats = available_seats - $1,
         updated_at = NOW()
     WHERE id = $2`,
    [ticketsBooked, eventId]
  );
};

export const restoreEventSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number
): Promise<void> => {
  await client.query(
    `UPDATE events
     SET available_seats = available_seats + $1,
         updated_at = NOW()
     WHERE id = $2`,
    [ticketsBooked, eventId]
  );
};

export const createBooking = async (
  client: PoolClient,
  data: {
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
  }
): Promise<BookingRecord> => {
  const result = await client.query<BookingRecord>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, $4, 'confirmed')
     RETURNING *`,
    [data.event_id, data.attendee_id, data.tickets_booked, data.total_price]
  );
  return result.rows[0]!;
};

export const findBookingsByAttendeeId = async (
  attendeeId: number
): Promise<UserBookingView[]> => {
  const result = await query<UserBookingJoinRow>(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const findBookingByIdWithEventForUpdate = async (
  client: PoolClient,
  bookingId: number
): Promise<BookingWithEventRow | null> => {
  const result = await client.query<BookingWithEventRow>(
    `SELECT
      b.*,
      e.date AS event_date
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.id = $1
    FOR UPDATE OF b`,
    [bookingId]
  );
  return result.rows[0] ?? null;
};

export const cancelBookingById = async (
  client: PoolClient,
  bookingId: number
): Promise<BookingRecord> => {
  const result = await client.query<BookingRecord>(
    `UPDATE bookings
     SET status = 'cancelled',
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [bookingId]
  );
  return result.rows[0]!;
};
