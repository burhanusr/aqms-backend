import {
  BreakpointWithRange,
  DeviceWithIndex,
  FinalIndexInput,
  IndexParameterInput,
  RawDataInput,
  SensorWithParameter,
} from "./calculation.types";

export interface ICalculationRepository {
  // Lookup operations
  findSensorByDeviceAndParameter(
    deviceId: number,
    parameterCode: string,
  ): Promise<SensorWithParameter | null>;

  findDeviceByCode(deviceCode: string): Promise<DeviceWithIndex | null>;

  findBreakpointForParameter(
    parameterId: number,
    indexId: number,
    concentration: number,
  ): Promise<BreakpointWithRange | null>;

  // Batch save operations
  saveMultipleRawData(data: RawDataInput[]): Promise<void>;

  saveMultipleIndexParameters(data: IndexParameterInput[]): Promise<void>;

  saveFinalIndex(data: FinalIndexInput): Promise<void>;
}
