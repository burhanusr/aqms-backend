import { RequestHandler } from "express";
import { ParameterService } from "./parameter.service";
import { asyncHandler } from "../../shared/utils/async-handler";

export class ParameterController {
  constructor(private readonly parameterService: ParameterService) {}

  public getAll: RequestHandler = asyncHandler(async (req, res) => {
    const parameters = await this.parameterService.getAll({
      index: String(req.query.index),
    });

    res.status(200).json({
      success: true,
      total: parameters.length,
      data: parameters,
    });
  });

  public getPollutants: RequestHandler = asyncHandler(async (req, res) => {
    const result = await this.parameterService.getPollutantsPaginated(
      Number(req.query.page ?? 1),
      Number(req.query.limit ?? 10),
    );

    res.status(200).json({
      success: true,
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit),
      data: result.parameters,
    });
  });

  public getEnvironment: RequestHandler = asyncHandler(async (req, res) => {
    const result = await this.parameterService.getEnvironmentPaginated(
      Number(req.query.page ?? 1),
      Number(req.query.limit ?? 10),
    );

    res.status(200).json({
      success: true,
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit),
      data: result.parameters,
    });
  });

  public getById: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const parameter = await this.parameterService.getById(id);

    res.status(200).json({
      success: true,
      data: parameter,
    });
  });

  public create: RequestHandler = asyncHandler(async (req, res) => {
    const data = req.body;

    const parameter = await this.parameterService.create(data);

    res.status(201).json({
      success: true,
      data: parameter,
    });
  });

  public update: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const data = req.body;

    const parameter = await this.parameterService.update(id, data);

    res.status(200).json({
      success: true,
      data: parameter,
    });
  });

  public delete: RequestHandler = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    await this.parameterService.delete(id);

    res.status(204).send();
  });
}
