import { RequestHandler } from "express";
import { DeviceService } from "./device.service";
import { asyncHandler } from "../../shared/utils/async-handler";
import { listDevicesSchema } from "./device.validation";

export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  /**
   * GET ALL DEVICES
   */
  public getAll: RequestHandler = asyncHandler(async (req, res) => {
    const { page, limit, isActive } = listDevicesSchema.parse({
      query: req.query,
    }).query;

    const result = await this.deviceService.getAllPaginated(
      page,
      limit,
      isActive,
    );

    res.status(200).json({
      success: true,
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit),
      data: result.devices,
    });
  });

  /**
   * GET DEVICE BY ID
   */
  public getById: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const device = await this.deviceService.getById(id);

    res.status(200).json({
      success: true,
      data: device,
    });
  });

  public create: RequestHandler = asyncHandler(async (req, res) => {
    const device = await this.deviceService.create(req.body);

    res.status(201).json({
      success: true,
      message: "Device created successfully",
      data: device,
    });
  });

  public update: RequestHandler = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const { parameterIds, ...updateData } = req.body;

    // If parameterIds are provided, handle sensor updates separately
    if (parameterIds) {
      // First update the device basic info
      const device = await this.deviceService.update(id, updateData);

      // Then update sensors
      await this.deviceService.updateSensors(id, parameterIds);

      // Fetch the updated device with new sensors
      const updatedDevice = await this.deviceService.getById(id);

      res.status(200).json({
        success: true,
        message: "Device updated successfully",
        data: updatedDevice,
      });
    } else {
      // Just update basic device info
      const device = await this.deviceService.update(id, updateData);

      res.status(200).json({
        success: true,
        message: "Device updated successfully",
        data: device,
      });
    }
  });

  /**
   * DELETE DEVICE
   */
  public delete: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    await this.deviceService.delete(id);

    res.status(204).send();
  });
}
