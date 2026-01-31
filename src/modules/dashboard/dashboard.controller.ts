// src/modules/dashboard/dashboard.controller.ts

import { Request, RequestHandler, Response } from "express";
import { DashboardService } from "./dashboard.service";
import { asyncHandler } from "../../shared/utils/async-handler";

export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /api/dashboard/overview
   */
  public getDashboardOverview: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { includeInactive } = req.query;

      const data = await this.dashboardService.getDashboardOverview(
        includeInactive as boolean | undefined,
      );

      res.status(200).json({
        success: true,
        data,
      });
    },
  );

  /**
   * GET /api/dashboard/devices
   */
  public getDevices: RequestHandler = asyncHandler(
    async (_req: Request, res: Response) => {
      const devices = await this.dashboardService.getActiveDevices();

      res.status(200).json({
        success: true,
        data: devices,
      });
    },
  );

  /**
   * GET /api/dashboard/devices/:deviceId
   */
  public getDeviceDetail: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { deviceId } = req.params;

      const device = await this.dashboardService.getDeviceDetail(
        Number(deviceId),
      );

      if (!device) {
        return res.status(404).json({
          success: false,
          message: "Device not found or has no data",
        });
      }

      res.status(200).json({
        success: true,
        data: device,
      });
    },
  );

  /**
   * GET /api/dashboard/devices/:deviceId/trend
   */
  public getDeviceTrend: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { deviceId } = req.params;
      const { hours, parameterId } = req.query;

      const trendData = await this.dashboardService.getDeviceTrend(
        Number(deviceId),
        hours ? Number(hours) : undefined,
        parameterId ? Number(parameterId) : undefined,
      );

      res.status(200).json({
        success: true,
        data: trendData,
      });
    },
  );

  /**
   * GET /api/dashboard/statistics
   */
  public getStatistics: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { includeInactive } = req.query;

      const statistics = await this.dashboardService.getStatistics(
        includeInactive as boolean | undefined,
      );

      res.status(200).json({
        success: true,
        data: statistics,
      });
    },
  );

  /**
   * GET /api/dashboard/standards/:standardCode/statistics
   */
  public getStandardStatistics: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { standardCode } = req.params;

      const statistics =
        await this.dashboardService.getStandardStatistics(standardCode);

      if (!statistics) {
        return res.status(404).json({
          success: false,
          message: "Air quality index standard not found",
        });
      }

      res.status(200).json({
        success: true,
        data: statistics,
      });
    },
  );

  /**
   * GET /api/dashboard/measurements/today
   */
  public getTodayMeasurements: RequestHandler = asyncHandler(
    async (_req: Request, res: Response) => {
      const count = await this.dashboardService.getTodayMeasurementsCount();

      res.status(200).json({
        success: true,
        data: {
          count,
          date: new Date().toISOString().split("T")[0],
        },
      });
    },
  );

  /**
   * GET /api/dashboard/alerts/unhealthy
   */
  public getUnhealthyDevices: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { includeInactive } = req.query;

      const count = await this.dashboardService.getUnhealthyDevicesCount(
        includeInactive as boolean | undefined,
      );

      res.status(200).json({
        success: true,
        data: {
          count,
          threshold: 100,
        },
      });
    },
  );
}
