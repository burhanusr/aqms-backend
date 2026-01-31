export interface AirQualityIndex {
  id: number;
  code: string;
  name: string;
}

export interface AirQualityIndexRange {
  id: number;
  iLow: number;
  iHigh: number;
  category: string;
  color: string;
  description?: string | null;
}

export interface AirQualityIndexDetail {
  id: number;
  code: string;
  name: string;
  ranges: AirQualityIndexRange[];
}
