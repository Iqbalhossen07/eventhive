import { Request, Response } from "express";
import * as bookingService from "./booking.service";
import { CreateBookingInput } from "./booking.validation";

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  const booking = await bookingService.createBooking(
    req.body as CreateBookingInput,
    req.user!.id
  );
  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
};

export const getUserBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  const bookings = await bookingService.getUserBookings(req.user!.id);
  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const cancelBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  const bookingId = Number(req.params.id);
  const cancelledBooking = await bookingService.cancelBooking(
    bookingId,
    req.user!.id
  );
  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: cancelledBooking,
  });
};
