import { Router } from "express";
import { sendSuccess } from "../utils/api-response";
import { randomUUID } from "node:crypto";
import { ConfigurationService } from "../services/configuration-service";
import { JiraApiError, JiraRestClient } from "../jira/jira-client";

export const sourcesRouter = Router();

sourcesRouter.get("/sources/status", async (_request, response, next) => {
  try {
    const configuration = await new ConfigurationService().get();
    if (!configuration) return sendSuccess(response, [{ source: "Jira", status: "not_configured", message: "Save a Jira configuration to check connectivity." }]);
    const email = process.env.JIRA_EMAIL; const token = process.env.JIRA_API_TOKEN;
    if (!email || !token) return sendSuccess(response, [{ source: "Jira", status: "not_configured", message: "Jira credentials are not configured in the server environment." }]);
    const client = new JiraRestClient(String(configuration.settings.jiraBaseUrl ?? ""), { email, apiToken: token });
    try {
      const result = await client.requestJson<{ displayName?: string }>("/rest/api/3/myself", {}, randomUUID());
      return sendSuccess(response, [{ source: "Jira", status: "available", checkedAt: new Date().toISOString(), requestId: result.requestId }]);
    } catch (error) {
      const message = error instanceof JiraApiError ? error.message : "Jira is unavailable.";
      return sendSuccess(response, [{ source: "Jira", status: "unavailable", checkedAt: new Date().toISOString(), requestId: error instanceof JiraApiError ? error.requestId : undefined, message }]);
    }
  } catch (error) { return next(error); }
});
