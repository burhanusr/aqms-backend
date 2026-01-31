import { z } from "zod";

export const listDevicesSchema = z.object({
  query: z.object({
    page: z
      .string()
      .regex(/^\d+$/, "Page must be a positive integer")
      .transform((val) => Number(val))
      .optional()
      .default(1),
    limit: z
      .string()
      .regex(/^\d+$/, "Limit must be a positive integer")
      .transform((val) => Number(val))
      .optional()
      .default(10),
    isActive: z
      .enum(["true", "false"])
      .transform((val) => val === "true")
      .optional(),
  }),
});

/**
 * GET DEVICE BY ID
 */
export const getDeviceByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid device ID"),
  }),
});

/**
 * CREATE DEVICE
 */
export const createDeviceSchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(1, "Device code is required")
      .max(64, "Device code must be at most 64 characters")
      .regex(
        /^[A-Z0-9-_]+$/,
        "Device code must contain only uppercase letters, numbers, hyphens, and underscores",
      ),
    name: z
      .string()
      .min(1, "Device name is required")
      .max(255, "Device name must be at most 255 characters"),
    location: z.string().max(255).optional(),
    indexId: z.coerce
      .number()
      .int()
      .positive("Index ID must be a positive integer"), // Use z.coerce.number()
    isActive: z.boolean().optional().default(true),
    parameterIds: z
      .array(z.coerce.number().int().positive()) // Also coerce parameterIds
      .min(1, "At least one parameter must be assigned"),
  }),
});

/**
 * UPDATE DEVICE
 */
export const updateDeviceSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid device ID"),
  }),
  body: z
    .object({
      name: z
        .string()
        .max(255, "Device name must be at most 255 characters")
        .optional(),
      location: z.string().max(255).optional(),
      indexId: z
        .number()
        .int()
        .positive("Index ID must be a positive integer")
        .or(z.string().regex(/^\d+$/).transform(Number))
        .optional(),
      isActive: z.boolean().optional(),
      parameterIds: z
        .array(z.number().int().positive())
        .min(1, "At least one parameter must be assigned")
        .optional(),
    })
    .refine(
      (data) =>
        data.name !== undefined ||
        data.location !== undefined ||
        data.indexId !== undefined ||
        data.isActive !== undefined ||
        data.parameterIds !== undefined,
      {
        message: "At least one field must be provided to update",
      },
    ),
});

/**
 * DELETE DEVICE
 */
export const deleteDeviceSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid device ID"),
  }),
});
