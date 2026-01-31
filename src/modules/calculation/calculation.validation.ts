import { z } from "zod";

/**
 * PROCESS TELEMETRY
 */
export const processTelemetrySchema = z.object({
  body: z.object({
    deviceCode: z
      .string()
      .min(1, "Device code is required")
      .max(64, "Device code must be at most 64 characters"),
    timestamp: z.string().datetime().optional(),
    indexCode: z
      .string()
      .max(32, "Index code must be at most 32 characters")
      .optional()
      .default("ISPU"),
    data: z
      .array(
        z.object({
          pollutantCode: z
            .string()
            .min(1, "Pollutant code is required")
            .max(32, "Pollutant code must be at most 32 characters"),
          value: z.number().min(0, "Pollutant value must be non-negative"),
        }),
      )
      .min(1, "At least one pollutant reading is required"),
  }),
});
