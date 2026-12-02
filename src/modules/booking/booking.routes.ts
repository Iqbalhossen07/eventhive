import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import * as bookingController from "./booking.controller";
import {
  bookingIdParamsSchema,
  createBookingSchema,
} from "./booking.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  validateRequest({ body: createBookingSchema }),
  bookingController.createBooking
);

router.get("/", authenticate, bookingController.getUserBookings);

router.patch(
  "/:id/cancel",
  authenticate,
  validateRequest({ params: bookingIdParamsSchema }),
  bookingController.cancelBooking
);

export const bookingRoutes = router;
