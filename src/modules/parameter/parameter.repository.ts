import {
  CreateParameterDTO,
  Parameter,
  ParameterDetail,
  UpdateParameterDTO,
} from "./parameter.types";

export interface IParameterRepository {
  findAll(query?: { index?: string }): Promise<Parameter[]>;

  findPollutantsPaginated(
    page: number,
    limit: number,
  ): Promise<{ parameters: Parameter[]; total: number }>;

  findEnvironmentPaginated(
    page: number,
    limit: number,
  ): Promise<{ parameters: Parameter[]; total: number }>;

  findById(id: number): Promise<ParameterDetail | null>;
  findByCode(code: string): Promise<ParameterDetail | null>;

  isUsed(id: number): Promise<boolean>;

  // Mutation methods
  create(data: CreateParameterDTO): Promise<ParameterDetail>;
  update(id: number, data: UpdateParameterDTO): Promise<ParameterDetail>;
  deleteById(id: number): Promise<void>;
}
