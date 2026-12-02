import { withTransaction } from "../../config/db";
import { JwtUserPayload } from "../../types/express";
import { AppError } from "../../utils/AppError";
import * as eventRepository from "./event.repository";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const createEvent = async (
  payload: CreateEventInput,
  organizerId: number
): Promise<eventRepository.EventRecord> => {
  return eventRepository.createEvent({
    ...payload,
    organizer_id: organizerId,
  });
};

export const getAllEvents = async (
  search?: string
): Promise<eventRepository.EventRecord[]> => {
  return eventRepository.findAllEvents(search);
};

export const getEventById = async (
  eventId: number
): Promise<eventRepository.EventWithOrganizer> => {
  const event = await eventRepository.findEventByIdWithOrganizer(eventId);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

export const updateEvent = async (
  eventId: number,
  payload: UpdateEventInput,
  user: JwtUserPayload
): Promise<eventRepository.EventRecord> => {
  return withTransaction(async (client) => {
    const existingEvent = await eventRepository.findEventByIdForUpdate(
      client,
      eventId
    );
    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
      throw new AppError(
        403,
        "Forbidden: Only the event organizer can update this event"
      );
    }

    const updates: Parameters<typeof eventRepository.updateEventDynamic>[2] = {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
      ...(payload.category !== undefined ? { category: payload.category } : {}),
      ...(payload.date !== undefined ? { date: payload.date } : {}),
      ...(payload.location !== undefined ? { location: payload.location } : {}),
      ...(payload.price !== undefined ? { price: payload.price.toFixed(2) } : {}),
    };

    if (payload.total_seats !== undefined) {
      const soldTickets = await eventRepository.getConfirmedSoldTickets(
        client,
        eventId
      );
      const newAvailableSeats = payload.total_seats - soldTickets;

      if (newAvailableSeats < 0) {
        throw new AppError(
          400,
          `Total seats cannot be less than tickets already sold (${soldTickets})`
        );
      }

      updates.total_seats = payload.total_seats;
      updates.available_seats = newAvailableSeats;
    }

    return eventRepository.updateEventDynamic(client, eventId, updates);
  });
};

export const deleteEvent = async (
  eventId: number,
  user: JwtUserPayload
): Promise<void> => {
  await withTransaction(async (client) => {
    const existingEvent = await eventRepository.findEventByIdForUpdate(
      client,
      eventId
    );
    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
      throw new AppError(
        403,
        "Forbidden: Only the event organizer can delete this event"
      );
    }

    const hasConfirmed = await eventRepository.hasConfirmedBookings(
      client,
      eventId
    );
    if (hasConfirmed) {
      throw new AppError(
        400,
        "Cannot delete event that has confirmed bookings"
      );
    }

    await eventRepository.deleteEventById(client, eventId);
  });
};
