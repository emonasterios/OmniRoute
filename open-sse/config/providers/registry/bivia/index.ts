import type { RegistryEntry } from "../../shared.ts";

export const biviaProvider: RegistryEntry = {
  id: "bivia",
  alias: "articul8",
  format: "bivia",
  executor: "default",
  baseUrl: "https://api.articul8.ai/bivia",
  authType: "apikey",
  authHeader: "bearer",
};
