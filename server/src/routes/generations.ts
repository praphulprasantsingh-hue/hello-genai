import { Router } from "express";
import { z } from "zod";
import { validateParams } from "../middleware/validation";
import { sendError } from "../utils/api-response";
import { sendSuccess } from "../utils/api-response";
import { ReportGenerationService } from "../services/report-generation-service";

export const generationsRouter = Router();
const generations = new ReportGenerationService();

const generationParams = z.object({ generationId: z.string().uuid() });

generationsRouter.get("/:generationId", validateParams(generationParams), async (request, response, next) => {
  try {
    const result = await generations.get(request.params.generationId);
    return result ? sendSuccess(response, result) : sendError(response, 404, "GENERATION_NOT_FOUND", "The requested generation was not found.");
  } catch (error) { return next(error); }
});

generationsRouter.post("/:generationId/cancel", validateParams(generationParams), async (request, response, next) => {
  try {
    const changed = await generations.cancel(request.params.generationId);
    return changed ? sendSuccess(response, { cancelRequested: true }) : sendError(response, 409, "GENERATION_NOT_CANCELLABLE", "The generation is not queued or running.");
  } catch (error) { return next(error); }
});
