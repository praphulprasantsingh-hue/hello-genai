import { randomUUID } from "node:crypto";
import { RequestHandler } from "express";

const requestIdPattern = /^[a-zA-Z0-9._:-]{1,100}$/;

export const requestIdMiddleware: RequestHandler = (request, response, next) => {
  const suppliedId = request.header("x-request-id");
  const requestId = suppliedId && requestIdPattern.test(suppliedId)
    ? suppliedId
    : randomUUID();

  response.locals.requestId = requestId;
  response.setHeader("x-request-id", requestId);
  next();
};
