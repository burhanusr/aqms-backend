// src/modules/dashboard/dashboard.routes.ts

import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import {
  getDashboardOverviewSchema,
  getDevicesSchema,
  getDeviceDetailSchema,
  getDeviceTrendSchema,
  getStatisticsSchema,
  getStandardStatisticsSchema,
  getTodayMeasurementsSchema,
  getUnhealthyDevicesSchema,
} from "./dashboard.validation";

export function createDashboardRouter(
  dashboardController: DashboardController,
): Router {
  const router = Router();

  /**
   * @route   GET /api/dashboard/overview
   * @desc    Get complete dashboard overview with statistics and all devices
   * @access  Public
   * @query   includeInactive (optional) - Include inactive devices
   */
  router.get(
    "/overview",
    validate(getDashboardOverviewSchema),
    dashboardController.getDashboardOverview,
  );

  /**
   * @route   GET /api/dashboard/devices
   * @desc    Get all devices with their latest data
   * @access  Public
   * @query   includeInactive (optional) - Include inactive devices
   */
  router.get(
    "/devices",
    validate(getDevicesSchema),
    dashboardController.getDevices,
  );

  /**
   * @route   GET /api/dashboard/devices/:deviceId
   * @desc    Get detailed information for a specific device
   * @access  Public
   * @param   deviceId - Device ID
   */
  router.get(
    "/devices/:deviceId",
    validate(getDeviceDetailSchema),
    dashboardController.getDeviceDetail,
  );

  /**
   * @route   GET /api/dashboard/devices/:deviceId/trend
   * @desc    Get trend data for a specific device
   * @access  Public
   * @param   deviceId - Device ID
   * @query   hours (optional, default: 24) - Number of hours to look back (max 168)
   * @query   parameterId (optional) - Specific parameter ID (defaults to dominant pollutant)
   */
  router.get(
    "/devices/:deviceId/trend",
    validate(getDeviceTrendSchema),
    dashboardController.getDeviceTrend,
  );

  /**
   * @route   GET /api/dashboard/statistics
   * @desc    Get dashboard statistics only (without device data)
   * @access  Public
   * @query   includeInactive (optional) - Include inactive devices in stats
   */
  router.get(
    "/statistics",
    validate(getStatisticsSchema),
    dashboardController.getStatistics,
  );

  /**
   * @route   GET /api/dashboard/standards/:standardCode/statistics
   * @desc    Get statistics for a specific air quality index standard
   * @access  Public
   * @param   standardCode - Standard code (e.g., 'ISPU', 'AQI_US')
   */
  router.get(
    "/standards/:standardCode/statistics",
    validate(getStandardStatisticsSchema),
    dashboardController.getStandardStatistics,
  );

  /**
   * @route   GET /api/dashboard/measurements/today
   * @desc    Get count of measurements recorded today
   * @access  Public
   */
  router.get(
    "/measurements/today",
    validate(getTodayMeasurementsSchema),
    dashboardController.getTodayMeasurements,
  );

  /**
   * @route   GET /api/dashboard/alerts/unhealthy
   * @desc    Get count of devices with unhealthy air quality (index > 100)
   * @access  Public
   * @query   includeInactive (optional) - Include inactive devices
   */
  router.get(
    "/alerts/unhealthy",
    validate(getUnhealthyDevicesSchema),
    dashboardController.getUnhealthyDevices,
  );

  return router;
}
