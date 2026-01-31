import { z } from "zod";

/**
 * ENUM
 */
export const ParameterTypeEnum = z.enum(["POLLUTANT", "ENVIRONMENT"]);

/**
 * BREAKPOINT
 */
const breakpointSchema = z.object({
  indexRangeId: z.number().int().positive(),
  cLow: z.number().min(0),
  cHigh: z.number().min(0),
});

export const listParametersSchema = z.object({
  query: z.object({
    index: z.string().min(1).toLowerCase().optional(),
  }),
});

export const listParametersPaginatedSchema = z.object({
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

export const getParameterByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid parameter ID"),
  }),
});

export const createParameterSchema = z.object({
  body: z
    .object({
      code: z
        .string()
        .min(1, "Parameter code is required")
        .max(32)
        .regex(/^[A-Z0-9-_]+$/, "Invalid code format"),

      name: z.string().min(1).max(100),

      unit: z.string().min(1).max(32),

      type: ParameterTypeEnum,

      isIndexable: z.boolean(),

      averagingTime: z.string().max(32).nullable().optional(),

      breakpoints: z.array(breakpointSchema).optional(),
    })
    .superRefine((data, ctx) => {
      // POLLUTANT RULES
      if (data.type === "POLLUTANT") {
        if (!data.averagingTime) {
          ctx.addIssue({
            code: "custom",
            path: ["averagingTime"],
            message: "averagingTime is required for POLLUTANT",
          });
        }

        if (data.isIndexable !== true) {
          ctx.addIssue({
            code: "custom",
            path: ["isIndexable"],
            message: "POLLUTANT must be indexable",
          });
        }

        if (!data.breakpoints || data.breakpoints.length === 0) {
          ctx.addIssue({
            code: "custom",
            path: ["breakpoints"],
            message: "breakpoints are required for POLLUTANT",
          });
        }
      }

      // ENVIRONMENT RULES
      if (data.type === "ENVIRONMENT") {
        if (data.averagingTime) {
          ctx.addIssue({
            code: "custom",
            path: ["averagingTime"],
            message: "ENVIRONMENT must not have averagingTime",
          });
        }

        if (data.isIndexable !== false) {
          ctx.addIssue({
            code: "custom",
            path: ["isIndexable"],
            message: "ENVIRONMENT must not be indexable",
          });
        }

        if (data.breakpoints?.length) {
          ctx.addIssue({
            code: "custom",
            path: ["breakpoints"],
            message: "ENVIRONMENT must not have breakpoints",
          });
        }
      }

      // BREAKPOINT INTEGRITY
      if (data.breakpoints) {
        const seen = new Set<number>();

        for (const bp of data.breakpoints) {
          if (bp.cLow > bp.cHigh) {
            ctx.addIssue({
              code: "custom",
              path: ["breakpoints"],
              message: "cLow must be less than or equal to cHigh",
            });
            break;
          }

          if (seen.has(bp.indexRangeId)) {
            ctx.addIssue({
              code: "custom",
              path: ["breakpoints"],
              message: "Duplicate indexRangeId is not allowed",
            });
            break;
          }

          seen.add(bp.indexRangeId);
        }
      }
    }),
});

export const updateParameterSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid parameter ID"),
  }),

  body: z
    .object({
      code: z
        .string()
        .max(32)
        .regex(/^[A-Z0-9-_]+$/, "Invalid code format")
        .optional(),

      name: z.string().max(100).optional(),

      unit: z.string().max(32).optional(),

      type: ParameterTypeEnum.optional(),

      isIndexable: z.boolean().optional(),

      averagingTime: z.string().max(32).nullable().optional(),

      breakpoints: z.array(breakpointSchema).optional(),
    })
    .superRefine((data, ctx) => {
      // ENVIRONMENT restriction
      if (data.type === "ENVIRONMENT") {
        if (data.breakpoints?.length) {
          ctx.addIssue({
            code: "custom",
            path: ["breakpoints"],
            message: "ENVIRONMENT must not have breakpoints",
          });
        }

        if (data.averagingTime) {
          ctx.addIssue({
            code: "custom",
            path: ["averagingTime"],
            message: "ENVIRONMENT must not have averagingTime",
          });
        }
      }

      // BREAKPOINT INTEGRITY
      if (data.breakpoints) {
        const seen = new Set<number>();

        for (const bp of data.breakpoints) {
          if (bp.cLow > bp.cHigh) {
            ctx.addIssue({
              code: "custom",
              path: ["breakpoints"],
              message: "cLow must be less than or equal to cHigh",
            });
            break;
          }

          if (seen.has(bp.indexRangeId)) {
            ctx.addIssue({
              code: "custom",
              path: ["breakpoints"],
              message: "Duplicate indexRangeId is not allowed",
            });
            break;
          }

          seen.add(bp.indexRangeId);
        }
      }
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided to update",
    }),
});

export const deleteParameterSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "Invalid parameter ID"),
  }),
});
