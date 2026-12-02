import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import * as eventController from "./event.controller";
import {
  createEventSchema,
  getEventsQuerySchema,
  idParamsSchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest({ body: createEventSchema }),
  eventController.createEvent
);

router.get(
  "/",
  validateRequest({ query: getEventsQuerySchema }),
  eventController.getAllEvents
);

router.get(
  "/:id",
  validateRequest({ params: idParamsSchema }),
  eventController.getEventById
);

router.patch(
  "/:id",
  authenticate,
  validateRequest({ params: idParamsSchema, body: updateEventSchema }),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authenticate,
  validateRequest({ params: idParamsSchema }),
  eventController.deleteEvent
);

export const eventRoutes = router;
