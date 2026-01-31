import { z } from "zod";

/**
 * LIST AIR QUALITY INDICES
 */
export const listAirQualityIndicesSchema = z.object({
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
  }),
});

/**
 * GET AIR QUALITY INDEX BY ID
 */
export const getAirQualityIndexByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid air quality index ID"),
  }),
});

/**
 * CREATE AIR QUALITY INDEX
 */
export const createAirQualityIndexSchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(1, "Air quality index code is required")
      .max(32, "Air quality index code must be at most 32 characters")
      .regex(
        /^[A-Z0-9-_]+$/,
        "Code must contain only uppercase letters, numbers, hyphens, and underscores",
      ),
    name: z
      .string()
      .min(1, "Air quality index name is required")
      .max(100, "Air quality index name must be at most 100 characters"),
    ranges: z
      .array(
        z.object({
          iLow: z.number().int().min(0, "iLow must be a non-negative integer"),
          iHigh: z
            .number()
            .int()
            .min(0, "iHigh must be a non-negative integer"),
          category: z
            .string()
            .min(1, "Category is required")
            .max(50, "Category must be at most 50 characters"),
          description: z.string().optional(),
        }),
      )
      .optional()
      .refine(
        (ranges) => {
          if (!ranges || ranges.length === 0) return true;
          return ranges.every((range) => range.iLow <= range.iHigh);
        },
        {
          message: "iLow must be less than or equal to iHigh for all ranges",
        },
      ),
  }),
});

/**
 * UPDATE AIR QUALITY INDEX
 */
export const updateAirQualityIndexSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid air quality index ID"),
  }),
  body: z
    .object({
      code: z
        .string()
        .max(32, "Air quality index code must be at most 32 characters")
        .regex(
          /^[A-Z0-9-_]+$/,
          "Code must contain only uppercase letters, numbers, hyphens, and underscores",
        )
        .optional(),
      name: z
        .string()
        .max(100, "Air quality index name must be at most 100 characters")
        .optional(),
      ranges: z
        .array(
          z.object({
            iLow: z
              .number()
              .int()
              .min(0, "iLow must be a non-negative integer"),
            iHigh: z
              .number()
              .int()
              .min(0, "iHigh must be a non-negative integer"),
            category: z
              .string()
              .min(1, "Category is required")
              .max(50, "Category must be at most 50 characters"),
            description: z.string().optional(),
          }),
        )
        .optional()
        .refine(
          (ranges) => {
            if (!ranges || ranges.length === 0) return true;
            return ranges.every((range) => range.iLow <= range.iHigh);
          },
          {
            message: "iLow must be less than or equal to iHigh for all ranges",
          },
        ),
    })
    .refine(
      (data) =>
        data.code !== undefined ||
        data.name !== undefined ||
        data.ranges !== undefined,
      {
        message: "At least one field must be provided to update",
      },
    ),
});

/**
 * DELETE AIR QUALITY INDEX
 */
export const deleteAirQualityIndexSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid air quality index ID"),
  }),
});
