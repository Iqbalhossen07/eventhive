import { PoolClient } from "pg";
import { query } from "../../config/db";

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

interface EventJoinRow extends EventRecord {
  org_id: number;
  org_name: string;
  org_email: string;
}

export const createEvent = async (
  data: {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
    organizer_id: number;
  }
): Promise<EventRecord> => {
  const result = await query<EventRecord>(
    `INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price.toFixed(2),
      data.organizer_id,
    ]
  );
  return result.rows[0]!;
};

export const findAllEvents = async (search?: string): Promise<EventRecord[]> => {
  if (search && search.trim() !== "") {
    const pattern = `%${search.trim()}%`;
    const result = await query<EventRecord>(
      `SELECT *
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [pattern]
    );
    return result.rows;
  }

  const result = await query<EventRecord>(
    `SELECT *
     FROM events
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows;
};

export const findEventByIdWithOrganizer = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await query<EventJoinRow>(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      e.created_at,
      e.updated_at,
      u.id AS org_id,
      u.name AS org_name,
      u.email AS org_email
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1`,
    [id]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

export const findEventByIdForUpdate = async (
  client: PoolClient,
  id: number
): Promise<EventRecord | null> => {
  const result = await client.query<EventRecord>(
    `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
    [id]
  );
  return result.rows[0] ?? null;
};

export const getConfirmedSoldTickets = async (
  client: PoolClient,
  eventId: number
): Promise<number> => {
  const result = await client.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return result.rows[0]?.sold ?? 0;
};

const ALLOWED_UPDATE_FIELDS = new Set([
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "available_seats",
  "price",
]);

export const updateEventDynamic = async (
  client: PoolClient,
  eventId: number,
  updates: Partial<{
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
  }>
): Promise<EventRecord> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && ALLOWED_UPDATE_FIELDS.has(key)) {
      setClauses.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex += 1;
    }
  }

  setClauses.push("updated_at = NOW()");
  values.push(eventId);

  const sql = `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
  `;

  const result = await client.query<EventRecord>(sql, values);
  return result.rows[0]!;
};

export const hasConfirmedBookings = async (
  client: PoolClient,
  eventId: number
): Promise<boolean> => {
  const result = await client.query<{ has_confirmed: boolean }>(
    `SELECT EXISTS(
      SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed'
    ) AS has_confirmed`,
    [eventId]
  );
  return Boolean(result.rows[0]?.has_confirmed);
};

export const deleteEventById = async (
  client: PoolClient,
  eventId: number
): Promise<void> => {
  await client.query(`DELETE FROM events WHERE id = $1`, [eventId]);
};
