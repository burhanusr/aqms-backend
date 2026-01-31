import { AppError } from "../../shared/utils/app-error";
import { IParameterRepository } from "./parameter.repository";
import {
  CreateParameterDTO,
  Parameter,
  ParameterDetail,
  UpdateParameterDTO,
} from "./parameter.types";

export class ParameterService {
  constructor(private readonly parameterRepository: IParameterRepository) {}

  async getAll(query: { index?: string }): Promise<Parameter[]> {
    return this.parameterRepository.findAll(query);
  }

  async getPollutantsPaginated(page: number, limit: number) {
    const { parameters, total } =
      await this.parameterRepository.findPollutantsPaginated(page, limit);

    return { parameters, total, page, limit };
  }

  async getEnvironmentPaginated(page: number, limit: number) {
    const { parameters, total } =
      await this.parameterRepository.findEnvironmentPaginated(page, limit);

    return { parameters, total, page, limit };
  }

  async getById(id: number): Promise<ParameterDetail> {
    const parameter = await this.parameterRepository.findById(id);

    if (!parameter) {
      throw new AppError("Parameter not found", 404);
    }

    return parameter;
  }

  async getByCode(code: string): Promise<ParameterDetail> {
    const parameter = await this.parameterRepository.findByCode(code);

    if (!parameter) {
      throw new AppError("Parameter not found", 404);
    }

    return parameter;
  }

  async create(data: CreateParameterDTO): Promise<ParameterDetail> {
    const existingParameter = await this.parameterRepository.findByCode(
      data.code,
    );

    if (existingParameter) {
      throw new AppError("Parameter with this code already exists", 409);
    }

    // POLLUTANT rules
    if (data.type === "POLLUTANT") {
      if (!data.breakpoints || data.breakpoints.length === 0) {
        throw new AppError(
          "POLLUTANT parameter requires at least one breakpoint",
          400,
        );
      }

      this.validateBreakpoints(data.breakpoints);
    }

    // ENV rules
    if (data.type === "ENVIRONMENT") {
      if (data.breakpoints && data.breakpoints.length > 0) {
        throw new AppError("ENV parameter must not have breakpoints", 400);
      }
    }

    return this.parameterRepository.create(data);
  }

  async update(id: number, data: UpdateParameterDTO): Promise<ParameterDetail> {
    const parameter = await this.parameterRepository.findById(id);

    if (!parameter) {
      throw new AppError("Parameter not found", 404);
    }

    // code uniqueness
    if (data.code && data.code !== parameter.code) {
      const existingParameter = await this.parameterRepository.findByCode(
        data.code,
      );

      if (existingParameter) {
        throw new AppError("Parameter with this code already exists", 409);
      }
    }

    // DOMAIN VALIDATION
    if (parameter.type === "POLLUTANT") {
      if (data.breakpoints) {
        if (data.breakpoints.length === 0) {
          throw new AppError(
            "POLLUTANT parameter must have at least one breakpoint",
            400,
          );
        }

        this.validateBreakpoints(data.breakpoints);
      }
    }

    if (parameter.type === "ENVIRONMENT") {
      if (data.breakpoints && data.breakpoints.length > 0) {
        throw new AppError("ENV parameter must not have breakpoints", 400);
      }
    }

    return this.parameterRepository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    const parameter = await this.parameterRepository.findById(id);

    if (!parameter) {
      throw new AppError("Parameter not found", 404);
    }

    const isUsed = await this.parameterRepository.isUsed(id);

    if (isUsed) {
      throw new AppError(
        "Parameter cannot be deleted because it is already used in sensors or transactions",
        409,
      );
    }

    await this.parameterRepository.deleteById(id);
  }

  private validateBreakpoints(
    breakpoints: { indexRangeId: number; cLow: number; cHigh: number }[],
  ): void {
    const invalidBreakpoints = breakpoints.filter((bp) => bp.cLow > bp.cHigh);
    if (invalidBreakpoints.length > 0) {
      throw new AppError(
        "cLow must be less than or equal to cHigh for all breakpoints",
        400,
      );
    }

    const indexRangeIds = breakpoints.map((bp) => bp.indexRangeId.toString());
    const uniqueIndexRangeIds = new Set(indexRangeIds);

    if (indexRangeIds.length !== uniqueIndexRangeIds.size) {
      throw new AppError(
        "Duplicate index range IDs are not allowed in breakpoints",
        400,
      );
    }
  }
}
