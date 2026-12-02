import { Request, Response } from "express";
import * as eventService from "./event.service";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const createEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const event = await eventService.createEvent(
    req.body as CreateEventInput,
    req.user!.id
  );
  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

export const getAllEvents = async (
  req: Request,
  res: Response
): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const events = await eventService.getAllEvents(search);
  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

export const getEventById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const eventId = Number(req.params.id);
  const event = await eventService.getEventById(eventId);
  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

export const updateEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const eventId = Number(req.params.id);
  const updatedEvent = await eventService.updateEvent(
    eventId,
    req.body as UpdateEventInput,
    req.user!
  );
  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: updatedEvent,
  });
};

export const deleteEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const eventId = Number(req.params.id);
  await eventService.deleteEvent(eventId, req.user!);
  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
