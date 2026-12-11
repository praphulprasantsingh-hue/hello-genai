import { ApplicationEnvironment, loadEnvironment } from "./env";

let environment: ApplicationEnvironment | undefined;

export function getConfig(): ApplicationEnvironment {
  environment ??= loadEnvironment();
  return environment;
}

export function clearConfigCache(): void {
  environment = undefined;
}
