import type { components } from "@/services/openapi/mycelium-schema";

export type NativeUser = Pick<
  components["schemas"]["User"],
  "id" | "email" | "firstName" | "lastName"
>;
