import { AirQualityIndex } from "../aq-index/aq-index.types";

export interface Parameter {
  id: number;
  code: string;
  name: string;
  unit: string;
  averagingTime: number | null;
  isIndexable: boolean;
  indexStandard?: AirQualityIndex | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParameterBreakpoint {
  id: number;
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
  category: string;
  color: string;
  description: string | null;
  indexStandard: AirQualityIndex;
}

export interface ParameterDetail {
  id: number;
  code: string;
  name: string;
  unit: string;
  type: "POLLUTANT" | "ENVIRONMENT";
  isIndexable: boolean;
  averagingTime: number | null;
  createdAt: Date;
  updatedAt: Date;
  breakpoints: ParameterBreakpoint[] | null;
}

export interface CreateParameterDTO {
  code: string;
  name: string;
  unit: string;
  type: "POLLUTANT" | "ENVIRONMENT";
  isIndexable: boolean;
  averagingTime: number | null;
  breakpoints: Array<{
    indexRangeId: number;
    cLow: number;
    cHigh: number;
  }>;
}

export interface UpdateParameterDTO {
  code?: string;
  name?: string;
  unit?: string;
  type?: "POLLUTANT" | "ENVIRONMENT";
  isIndexable?: boolean;
  averagingTime?: number | null;
  breakpoints?: Array<{
    indexRangeId: number;
    cLow: number;
    cHigh: number;
  }>;
}
