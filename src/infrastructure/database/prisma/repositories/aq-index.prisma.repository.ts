import { IAirQualityIndexRepository } from "../../../../modules/aq-index/aq-index.repository";
import {
  AirQualityIndex,
  AirQualityIndexDetail,
} from "../../../../modules/aq-index/aq-index.types";

import { prisma } from "../client";

export class AirQualityIndexPrismaRepository implements IAirQualityIndexRepository {
  async findAll(): Promise<AirQualityIndex[]> {
    const indices = await prisma.masterAirQualityIndex.findMany({
      orderBy: { updatedAt: "desc" },
    });

    return indices.map((index) => ({
      id: index.id,
      code: index.code,
      name: index.name,
    }));
  }

  async findById(id: number): Promise<AirQualityIndexDetail | null> {
    const index = await prisma.masterAirQualityIndex.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,

        ranges: {
          select: {
            id: true,
            iLow: true,
            iHigh: true,
            category: true,
            color: true,
            description: true,
          },

          orderBy: { iLow: "asc" },
        },
      },
    });

    if (!index) return null;

    return {
      id: index.id,
      code: index.code,
      name: index.name,
      ranges: index.ranges.map((range) => ({
        id: range.id,
        iLow: range.iLow,
        iHigh: range.iHigh,
        category: range.category,
        color: range.color,
        description: range.description,
      })),
    };
  }

  async findByCode(code: string): Promise<AirQualityIndexDetail | null> {
    const index = await prisma.masterAirQualityIndex.findFirst({
      where: { code },
      select: {
        id: true,
        code: true,
        name: true,

        ranges: {
          select: {
            id: true,
            iLow: true,
            iHigh: true,
            category: true,
            color: true,
            description: true,
          },

          orderBy: { iLow: "asc" },
        },
      },
    });

    if (!index) return null;

    return {
      id: index.id,
      code: index.code,
      name: index.name,
      ranges: index.ranges.map((range) => ({
        id: range.id,
        iLow: range.iLow,
        iHigh: range.iHigh,
        category: range.category,
        color: range.color,
        description: range.description,
      })),
    };
  }
}
