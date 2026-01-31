import { AppError } from "../../shared/utils/app-error";
import { IAirQualityIndexRepository } from "./aq-index.repository";
import { AirQualityIndex, AirQualityIndexDetail } from "./aq-index.types";

export class AirQualityIndexService {
  constructor(
    private readonly airQualityIndexRepository: IAirQualityIndexRepository,
  ) {}

  async getAll(): Promise<AirQualityIndex[]> {
    return await this.airQualityIndexRepository.findAll();
  }

  async getById(id: number): Promise<AirQualityIndexDetail> {
    const index = await this.airQualityIndexRepository.findById(id);

    if (!index) {
      throw new AppError("Air quality index not found", 404);
    }

    return index;
  }

  async getByCode(code: string): Promise<AirQualityIndexDetail> {
    const index = await this.airQualityIndexRepository.findByCode(code);

    if (!index) {
      throw new AppError("Air quality index not found", 404);
    }

    return index;
  }
}
