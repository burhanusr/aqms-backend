// src/modules/dashboard/dashboard.validate.ts

import { z } from "zod";

// GET /api/dashboard/overview
export const getDashboardOverviewSchema = z.object({
  query: z.object({
    includeInactive: z
      .string()
      .optional()
      .transform((val) => val === "true")
      .pipe(z.boolean())
      .optional(),
  }),
});

// GET /api/dashboard/devices
export const getDevicesSchema = z.object({
  query: z.object({
    includeInactive: z
      .string()
      .optional()
      .transform((val) => val === "true")
      .pipe(z.boolean())
      .optional(),
  }),
});

// GET /api/dashboard/devices/:deviceId
export const getDeviceDetailSchema = z.object({
  params: z.object({
    deviceId: z
      .string()
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().int().positive()),
  }),
});

// GET /api/dashboard/devices/:deviceId/trend
export const getDeviceTrendSchema = z.object({
  params: z.object({
    deviceId: z
      .string()
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().int().positive()),
  }),
  query: z.object({
    hours: z
      .string()
      .optional()
      .default("24")
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().int().positive().max(168)), // Max 1 week
    parameterId: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined))
      .pipe(z.number().int().positive().optional()),
  }),
});

// GET /api/dashboard/statistics
export const getStatisticsSchema = z.object({
  query: z.object({
    includeInactive: z
      .string()
      .optional()
      .transform((val) => val === "true")
      .pipe(z.boolean())
      .optional(),
  }),
});

// GET /api/dashboard/standards/:standardCode/statistics
export const getStandardStatisticsSchema = z.object({
  params: z.object({
    standardCode: z.string().min(1).max(32),
  }),
});

// GET /api/dashboard/measurements/today - no params needed
export const getTodayMeasurementsSchema = z.object({});

// GET /api/dashboard/alerts/unhealthy
export const getUnhealthyDevicesSchema = z.object({
  query: z.object({
    includeInactive: z
      .string()
      .optional()
      .transform((val) => val === "true")
      .pipe(z.boolean())
      .optional(),
  }),
});
