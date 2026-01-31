import { RequestHandler } from "express";
import { AirQualityIndexService } from "./aq-index.service";
import { asyncHandler } from "../../shared/utils/async-handler";

export class AirQualityIndexController {
  constructor(
    private readonly airQualityIndexService: AirQualityIndexService,
  ) {}

  public getAll: RequestHandler = asyncHandler(async (req, res) => {
    const result = await this.airQualityIndexService.getAll();

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  public getById: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const index = await this.airQualityIndexService.getById(id);

    res.status(200).json({
      success: true,
      data: index,
    });
  });
}
