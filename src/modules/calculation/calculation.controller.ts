import { RequestHandler } from "express";
import { CalculationService } from "./calculation.service";
import { asyncHandler } from "../../shared/utils/async-handler";

export class CalculationController {
  constructor(private readonly calculationService: CalculationService) {}

  /**
   * POST /api/calculations/process
   * Manually trigger telemetry processing (useful for testing)
   */
  public processTelemetry: RequestHandler = asyncHandler(async (req, res) => {
    const { deviceCode, timestamp, data } = req.body;

    const telemetryData = {
      deviceCode,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      data,
    };

    const result =
      await this.calculationService.processTelemetry(telemetryData);

    res.status(200).json({
      success: true,
      data: {
        deviceCode: result.deviceCode,
        indexCode: result.indexCode,
        indexName: result.indexName,
        indexValue: result.indexValue,
        category: result.category,
        dominantPollutant: result.dominantPollutant,
        parameters: result.parameters,
        timestamp: result.timestamp,
      },
    });
  });
}
