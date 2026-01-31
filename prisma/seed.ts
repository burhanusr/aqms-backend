import { prisma } from "../src/infrastructure/database/prisma/client";

async function main() {
  /**
   * 1. MASTER AIR QUALITY INDEX
   */
  await prisma.masterAirQualityIndex.createMany({
    data: [
      {
        code: "ISPU",
        name: "Indeks Standar Pencemar Udara",
      },
    ],
  });

  const ispu = await prisma.masterAirQualityIndex.findFirstOrThrow();

  /**
   * 2. MASTER PARAMETER (POLLUTANTS + ENVIRONMENT)
   * Note: Changed from masterPollutant to masterParameter
   * Added type: "POLLUTANT" and isIndexable: true for pollutants
   * Added type: "ENVIRONMENT" and isIndexable: false for environmental parameters
   */
  await prisma.masterParameter.createMany({
    data: [
      // Pollutant parameters (indexable)
      {
        code: "PM10",
        name: "PM10",
        unit: "µg/m³",
        averagingTime: 1440, // 24 jam
        type: "POLLUTANT",
        isIndexable: true,
      },
      {
        code: "PM25",
        name: "PM2.5",
        unit: "µg/m³",
        averagingTime: 1440, // 24 jam
        type: "POLLUTANT",
        isIndexable: true,
      },
      {
        code: "SO2",
        name: "SO2",
        unit: "µg/m³",
        averagingTime: 1440, // 24 jam
        type: "POLLUTANT",
        isIndexable: true,
      },
      {
        code: "CO",
        name: "CO",
        unit: "mg/m³",
        averagingTime: 480, // 8 jam
        type: "POLLUTANT",
        isIndexable: true,
      },
      {
        code: "O3",
        name: "O3",
        unit: "µg/m³",
        averagingTime: 60, // 1 jam
        type: "POLLUTANT",
        isIndexable: true,
      },
      {
        code: "NO2",
        name: "NO2",
        unit: "µg/m³",
        averagingTime: 60, // 1 jam
        type: "POLLUTANT",
        isIndexable: true,
      },

      // Environmental parameters (non-indexable)
      {
        code: "CO2",
        name: "Carbon Dioxide",
        unit: "ppm",
        averagingTime: null,
        type: "ENVIRONMENT",
        isIndexable: false,
      },
      {
        code: "TEMP",
        name: "Temperature",
        unit: "°C",
        averagingTime: null,
        type: "ENVIRONMENT",
        isIndexable: false,
      },
      {
        code: "HUM",
        name: "Humidity",
        unit: "%",
        averagingTime: null,
        type: "ENVIRONMENT",
        isIndexable: false,
      },
    ],
  });

  const pollutantParameters = await prisma.masterParameter.findMany({
    where: { type: "POLLUTANT" },
  });

  const allParameters = await prisma.masterParameter.findMany();

  /**
   * 3. ISPU RANGE
   */
  await prisma.masterAirQualityIndexRange.createMany({
    data: [
      {
        indexId: ispu.id,
        iLow: 0,
        iHigh: 50,
        category: "Baik",
        color: "#00cc00",
        description: "Tidak berdampak pada kesehatan",
      },
      {
        indexId: ispu.id,
        iLow: 51,
        iHigh: 100,
        category: "Sedang",
        color: "#0000cc",
        description: "Tidak berpengaruh pada kesehatan manusia atau hewan",
      },
      {
        indexId: ispu.id,
        iLow: 101,
        iHigh: 200,
        category: "Tidak Sehat",
        color: "#cccc00",
        description: "Merugikan manusia, hewan, dan tumbuhan",
      },
      {
        indexId: ispu.id,
        iLow: 201,
        iHigh: 300,
        category: "Sangat Tidak Sehat",
        color: "#cc0000",
        description: "Meningkatkan risiko kesehatan serius",
      },
      {
        indexId: ispu.id,
        iLow: 301,
        iHigh: 500,
        category: "Berbahaya",
        color: "#000000",
        description: "Berbahaya bagi kesehatan",
      },
    ],
  });

  const ranges = await prisma.masterAirQualityIndexRange.findMany({
    orderBy: { iLow: "asc" },
  });

  /**
   * 4. PARAMETER BREAKPOINT
   * Note: Changed from masterPollutantBreakpoint to masterParameterBreakpoint
   * Changed pollutantId to parameterId
   * Only create breakpoints for POLLUTANT type parameters
   */
  const breakpointMap: Record<string, { cLow: number; cHigh: number }[]> = {
    PM10: [
      { cLow: 0, cHigh: 50 },
      { cLow: 51, cHigh: 150 },
      { cLow: 151, cHigh: 350 },
      { cLow: 351, cHigh: 420 },
      { cLow: 421, cHigh: 500 },
    ],
    PM25: [
      { cLow: 0, cHigh: 15 },
      { cLow: 16, cHigh: 55 },
      { cLow: 56, cHigh: 150 },
      { cLow: 151, cHigh: 250 },
      { cLow: 251, cHigh: 500 },
    ],
    SO2: [
      { cLow: 0, cHigh: 80 },
      { cLow: 81, cHigh: 365 },
      { cLow: 366, cHigh: 800 },
      { cLow: 801, cHigh: 1600 },
      { cLow: 1601, cHigh: 2100 },
    ],
    CO: [
      { cLow: 0, cHigh: 5 },
      { cLow: 5.1, cHigh: 10 },
      { cLow: 10.1, cHigh: 17 },
      { cLow: 17.1, cHigh: 34 },
      { cLow: 34.1, cHigh: 46 },
    ],
    O3: [
      { cLow: 0, cHigh: 120 },
      { cLow: 121, cHigh: 235 },
      { cLow: 236, cHigh: 400 },
      { cLow: 401, cHigh: 800 },
      { cLow: 801, cHigh: 1000 },
    ],
    NO2: [
      { cLow: 0, cHigh: 113 },
      { cLow: 114, cHigh: 226 },
      { cLow: 227, cHigh: 1130 },
      { cLow: 1131, cHigh: 2260 },
      { cLow: 2261, cHigh: 3000 },
    ],
  };

  await prisma.masterParameterBreakpoint.createMany({
    data: pollutantParameters.flatMap((parameter) =>
      ranges.map((range, idx) => ({
        parameterId: parameter.id,
        indexRangeId: range.id,
        cLow: breakpointMap[parameter.code][idx].cLow,
        cHigh: breakpointMap[parameter.code][idx].cHigh,
      })),
    ),
  });

  /**
   * 5. MASTER DEVICE - Add 20 devices with dynamic isActive
   */
  const deviceData = Array.from({ length: 20 }, (_, i) => ({
    indexId: ispu.id,
    code: `DEV${String(i + 1).padStart(3, "0")}`,
    name: `Device ${i + 1}`,
    location: `City ${i + 1}`,
    isActive: Math.random() > 0.3,
  }));

  await prisma.masterDevice.createMany({
    data: deviceData,
  });

  const devices = await prisma.masterDevice.findMany();

  /**
   * 6. MASTER SENSOR - Assign a random subset of parameters to each device
   * Note: Changed pollutantId to parameterId
   * Now includes both POLLUTANT and ENVIRONMENT type parameters
   */
  const sensorsData: Array<{
    deviceId: number;
    parameterId: number;
    channelCode: string;
    serialNumber: string;
  }> = [];

  for (const device of devices) {
    // Pick random 4-8 parameters per device (mix of pollutants and environment)
    const shuffledParameters = [...allParameters].sort(
      () => Math.random() - 0.5,
    );
    const numParameters = Math.floor(Math.random() * 5) + 4; // 4-8 parameters
    const selectedParameters = shuffledParameters.slice(0, numParameters);

    selectedParameters.forEach((parameter, idx) => {
      sensorsData.push({
        deviceId: device.id,
        parameterId: parameter.id,
        channelCode: `CH${idx + 1}`,
        serialNumber: `SN-${device.code}-${parameter.code}`,
      });
    });
  }

  await prisma.masterSensor.createMany({
    data: sensorsData,
  });

  console.log("✅ Initial ISPU + 20 Device + Sensor Seeder completed");
  console.log(
    `   - Created ${pollutantParameters.length} pollutant parameters`,
  );
  console.log(
    `   - Created ${allParameters.length - pollutantParameters.length} environment parameters`,
  );
  console.log(`   - Created ${devices.length} devices`);
  console.log(`   - Created ${sensorsData.length} sensors`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
