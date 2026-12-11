import { Router } from "express";
import { z } from "zod";
import { ConfigurationService, ConfigurationValidationError } from "../services/configuration-service";
import { validateBody } from "../middleware/validation";
import { sendSuccess } from "../utils/api-response";
import { validateJiraConfiguration } from "../jira/configuration-validator";

export const configurationRouter = Router();
const service = new ConfigurationService();
const saveRequest = z.object({ configuration: z.unknown().optional(), expectedVersion: z.number().int().positive().optional() }).passthrough();

configurationRouter.put("/configuration", validateBody(saveRequest), async (_request, response, next) => {
  try {
    const body = response.locals.validatedBody as z.infer<typeof saveRequest>;
    const input = body.configuration ?? Object.fromEntries(Object.entries(body).filter(([key]) => key !== "expectedVersion"));
    const revision = await service.save(input, body.expectedVersion);
    return sendSuccess(response, { configuration: revision.settings, version: revision.revision, id: revision.configurationId }, [], 200);
  } catch (error) { return next(error); }
});

configurationRouter.post("/configuration/validate", validateBody(z.unknown()), async (_request, response, next) => {
  try {
    const configuration = service.validate(response.locals.validatedBody);
    const credentials = process.env.JIRA_EMAIL && process.env.JIRA_API_TOKEN ? { email: process.env.JIRA_EMAIL, apiToken: process.env.JIRA_API_TOKEN } : null;
    return sendSuccess(response, await validateJiraConfiguration(configuration, credentials));
  } catch (error) {
    if (error instanceof ConfigurationValidationError) return sendSuccess(response, { valid: false, errors: error.errors, jiraConnectivity: "not-checked", jql: "not-checked", warnings: [] });
    return next(error);
  }
});

configurationRouter.get("/configuration", async (_request, response, next) => {
  try {
    const revision = await service.get();
    if (!revision) return sendSuccess(response, { configuration: null, validationStatus: "not-configured" }, [{ code: "CONFIGURATION_NOT_INITIALIZED", message: "Configure Jira scope and reporting rules before generating a report.", section: "configuration" }]);
    return sendSuccess(response, { configuration: revision.settings, version: revision.revision, id: revision.configurationId, validationStatus: "not-validated" });
  } catch (error) { return next(error); }
});
