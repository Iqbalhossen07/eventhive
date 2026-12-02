import { withTransaction } from "../../config/db";
import { AppError } from "../../utils/AppError";
import * as eventRepository from "../event/event.repository";
import * as bookingRepository from "./booking.repository";
import { CreateBookingInput } from "./booking.validation";

export const createBooking = async (
  payload: CreateBookingInput,
  userId: number
): Promise<bookingRepository.BookingRecord> => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findEventByIdForUpdate(
      client,
      payload.event_id
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === userId) {
      throw new AppError(
        403,
        "Forbidden: Organizers cannot book tickets for their own events"
      );
    }

    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = (
      Number(event.price) * payload.tickets_booked
    ).toFixed(2);

    await bookingRepository.decrementEventSeats(
      client,
      event.id,
      payload.tickets_booked
    );

    return bookingRepository.createBooking(client, {
      event_id: event.id,
      attendee_id: userId,
      tickets_booked: payload.tickets_booked,
      total_price: totalPrice,
    });
  });
};

export const getUserBookings = async (
  userId: number
): Promise<bookingRepository.UserBookingView[]> => {
  return bookingRepository.findBookingsByAttendeeId(userId);
};

export const cancelBooking = async (
  bookingId: number,
  userId: number
): Promise<bookingRepository.BookingRecord> => {
  return withTransaction(async (client) => {
    const booking = await bookingRepository.findBookingByIdWithEventForUpdate(
      client,
      bookingId
    );

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(
        403,
        "Forbidden: You can only cancel your own bookings"
      );
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );
    }

    const cancelledBooking = await bookingRepository.cancelBookingById(
      client,
      bookingId
    );

    await bookingRepository.restoreEventSeats(
      client,
      booking.event_id,
      booking.tickets_booked
    );

    return cancelledBooking;
  });
};
