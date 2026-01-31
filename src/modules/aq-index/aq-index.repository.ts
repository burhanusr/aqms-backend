import { AirQualityIndex, AirQualityIndexDetail } from "./aq-index.types";

export interface IAirQualityIndexRepository {
  findAll(): Promise<AirQualityIndex[]>;
  findById(id: number): Promise<AirQualityIndexDetail | null>;
  findByCode(code: string): Promise<AirQualityIndexDetail | null>;
}
