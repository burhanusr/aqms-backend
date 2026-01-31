import { IParameterRepository } from "../../../../modules/parameter/parameter.repository";
import {
  CreateParameterDTO,
  Parameter,
  ParameterDetail,
  UpdateParameterDTO,
} from "../../../../modules/parameter/parameter.types";
import { ParameterType } from "../../generated/prisma/enums";
import { prisma } from "../client";

export class ParameterPrismaRepository implements IParameterRepository {
  async findAll(query?: { index?: string }): Promise<Parameter[]> {
    // Build WHERE clause
    const whereConditions = [];

    // Always include ENVIRONMENT parameters
    whereConditions.push({ type: ParameterType.ENVIRONMENT });

    // Add POLLUTANT parameters (filtered by index if provided)
    if (query?.index) {
      whereConditions.push({
        type: ParameterType.POLLUTANT,
        breakpoints: {
          some: {
            indexRange: {
              index: {
                code: query.index,
              },
            },
          },
        },
      });
    } else {
      whereConditions.push({ type: ParameterType.POLLUTANT });
    }

    const parameters = await prisma.masterParameter.findMany({
      where: {
        OR: whereConditions,
      },
      include: {
        breakpoints: {
          take: 1,
          where: query?.index
            ? {
                indexRange: {
                  index: {
                    code: query.index,
                  },
                },
              }
            : undefined,
          include: {
            indexRange: {
              include: {
                index: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return parameters.map((parameter) => ({
      id: parameter.id,
      code: parameter.code,
      name: parameter.name,
      unit: parameter.unit,
      averagingTime: parameter.averagingTime,
      isIndexable: parameter.isIndexable,
      indexStandard: parameter.breakpoints[0]?.indexRange?.index
        ? {
            id: parameter.breakpoints[0].indexRange.index.id,
            code: parameter.breakpoints[0].indexRange.index.code,
            name: parameter.breakpoints[0].indexRange.index.name,
          }
        : null,

      createdAt: parameter.createdAt,
      updatedAt: parameter.updatedAt,
    }));
  }

  async findPollutantsPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [rows, total] = await prisma.$transaction([
      prisma.masterParameter.findMany({
        where: {
          type: "POLLUTANT",
          isIndexable: true,
        },
        select: {
          id: true,
          code: true,
          name: true,
          unit: true,
          averagingTime: true,
          isIndexable: true,
          createdAt: true,
          updatedAt: true,
          breakpoints: {
            take: 1,
            select: {
              indexRange: {
                select: {
                  index: {
                    select: { id: true, code: true, name: true },
                  },
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.masterParameter.count({
        where: { type: "POLLUTANT", isIndexable: true },
      }),
    ]);

    return {
      parameters: rows.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        unit: p.unit,
        averagingTime: p.averagingTime,
        isIndexable: p.isIndexable,
        indexStandard: {
          id: p.breakpoints[0].indexRange.index.id,
          code: p.breakpoints[0].indexRange.index.code,
          name: p.breakpoints[0].indexRange.index.name,
        },
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
      total,
    };
  }

  async findEnvironmentPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [rows, total] = await prisma.$transaction([
      prisma.masterParameter.findMany({
        where: {
          type: "ENVIRONMENT",
          isIndexable: false,
        },
        select: {
          id: true,
          code: true,
          name: true,
          unit: true,
          averagingTime: true,
          isIndexable: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.masterParameter.count({
        where: { type: "ENVIRONMENT", isIndexable: false },
      }),
    ]);

    return {
      parameters: rows.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        unit: p.unit,
        averagingTime: p.averagingTime,
        isIndexable: p.isIndexable,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
      total,
    };
  }

  async findById(id: number): Promise<ParameterDetail | null> {
    const parameter = await prisma.masterParameter.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        unit: true,
        averagingTime: true,
        type: true,
        isIndexable: true,
        createdAt: true,
        updatedAt: true,

        breakpoints: {
          select: {
            id: true,
            cLow: true,
            cHigh: true,

            indexRange: {
              select: {
                id: true,
                iLow: true,
                iHigh: true,
                category: true,
                color: true,
                description: true,

                index: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: {
            indexRange: {
              iLow: "asc",
            },
          },
        },
      },
    });

    if (!parameter) return null;

    return {
      id: parameter.id,
      code: parameter.code,
      name: parameter.name,
      unit: parameter.unit,
      type: parameter.type,
      isIndexable: parameter.isIndexable,
      averagingTime: parameter.averagingTime,
      createdAt: parameter.createdAt,
      updatedAt: parameter.updatedAt,
      breakpoints: parameter.breakpoints.map((breakpoint) => ({
        id: breakpoint.id,
        cLow: Number(breakpoint.cLow),
        cHigh: Number(breakpoint.cHigh),
        iLow: breakpoint.indexRange.iLow,
        iHigh: breakpoint.indexRange.iHigh,
        category: breakpoint.indexRange.category,
        color: breakpoint.indexRange.color,
        description: breakpoint.indexRange.description,
        indexStandard: {
          id: breakpoint.indexRange.index.id,
          code: breakpoint.indexRange.index.code,
          name: breakpoint.indexRange.index.name,
        },
      })),
    };
  }

  async findByCode(code: string): Promise<ParameterDetail | null> {
    const parameter = await prisma.masterParameter.findFirst({
      where: { code },
      select: {
        id: true,
        code: true,
        name: true,
        unit: true,
        averagingTime: true,
        type: true,
        isIndexable: true,
        createdAt: true,
        updatedAt: true,

        breakpoints: {
          select: {
            id: true,
            cLow: true,
            cHigh: true,

            indexRange: {
              select: {
                id: true,
                iLow: true,
                iHigh: true,
                color: true,
                category: true,
                description: true,

                index: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: {
            indexRange: {
              iLow: "asc",
            },
          },
        },
      },
    });

    if (!parameter) return null;

    return {
      id: parameter.id,
      code: parameter.code,
      name: parameter.name,
      unit: parameter.unit,
      type: parameter.type,
      isIndexable: parameter.isIndexable,
      averagingTime: parameter.averagingTime,
      createdAt: parameter.createdAt,
      updatedAt: parameter.updatedAt,
      breakpoints: parameter.breakpoints.map((breakpoint) => ({
        id: breakpoint.id,
        cLow: Number(breakpoint.cLow),
        cHigh: Number(breakpoint.cHigh),
        iLow: breakpoint.indexRange.iLow,
        iHigh: breakpoint.indexRange.iHigh,
        category: breakpoint.indexRange.category,
        color: breakpoint.indexRange.color,
        description: breakpoint.indexRange.description,
        indexStandard: {
          id: breakpoint.indexRange.index.id,
          code: breakpoint.indexRange.index.code,
          name: breakpoint.indexRange.index.name,
        },
      })),
    };
  }

  async create(data: CreateParameterDTO): Promise<ParameterDetail> {
    const parameter = await prisma.masterParameter.create({
      data: {
        code: data.code,
        name: data.name,
        unit: data.unit,
        type: data.type,
        isIndexable: data.isIndexable,
        averagingTime: data.averagingTime,
        breakpoints: {
          create: data.breakpoints.map((breakpoint) => ({
            indexRangeId: breakpoint.indexRangeId,
            cLow: breakpoint.cLow,
            cHigh: breakpoint.cHigh,
          })),
        },
      },
      select: {
        id: true,
        code: true,
        name: true,
        unit: true,
        averagingTime: true,
        type: true,
        isIndexable: true,
        createdAt: true,
        updatedAt: true,

        breakpoints: {
          select: {
            id: true,
            cLow: true,
            cHigh: true,

            indexRange: {
              select: {
                id: true,
                iLow: true,
                iHigh: true,
                category: true,
                color: true,
                description: true,

                index: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: {
            indexRange: {
              iLow: "asc",
            },
          },
        },
      },
    });

    return {
      id: parameter.id,
      code: parameter.code,
      name: parameter.name,
      unit: parameter.unit,
      type: parameter.type,
      isIndexable: parameter.isIndexable,
      averagingTime: parameter.averagingTime,
      createdAt: parameter.createdAt,
      updatedAt: parameter.updatedAt,
      breakpoints: parameter.breakpoints.map((breakpoint) => ({
        id: breakpoint.id,
        cLow: Number(breakpoint.cLow),
        cHigh: Number(breakpoint.cHigh),
        iLow: breakpoint.indexRange.iLow,
        iHigh: breakpoint.indexRange.iHigh,
        category: breakpoint.indexRange.category,
        color: breakpoint.indexRange.color,
        description: breakpoint.indexRange.description,
        indexStandard: {
          id: breakpoint.indexRange.index.id,
          code: breakpoint.indexRange.index.code,
          name: breakpoint.indexRange.index.name,
        },
      })),
    };
  }

  async update(id: number, data: UpdateParameterDTO): Promise<ParameterDetail> {
    if (data.breakpoints) {
      await prisma.masterParameterBreakpoint.deleteMany({
        where: { parameterId: id },
      });
    }

    const parameter = await prisma.masterParameter.update({
      where: { id },
      data: {
        code: data.code,
        name: data.name,
        unit: data.unit,
        type: data.type,
        isIndexable: data.isIndexable,
        averagingTime: data.averagingTime,
        breakpoints: data.breakpoints
          ? {
              create: data.breakpoints.map((breakpoint) => ({
                indexRangeId: breakpoint.indexRangeId,
                cLow: breakpoint.cLow,
                cHigh: breakpoint.cHigh,
              })),
            }
          : undefined,
      },
      select: {
        id: true,
        code: true,
        name: true,
        unit: true,
        averagingTime: true,
        type: true,
        isIndexable: true,
        createdAt: true,
        updatedAt: true,

        breakpoints: {
          select: {
            id: true,
            cLow: true,
            cHigh: true,

            indexRange: {
              select: {
                id: true,
                iLow: true,
                iHigh: true,
                category: true,
                color: true,
                description: true,

                index: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: {
            indexRange: {
              iLow: "asc",
            },
          },
        },
      },
    });

    return {
      id: parameter.id,
      code: parameter.code,
      name: parameter.name,
      unit: parameter.unit,
      type: parameter.type,
      isIndexable: parameter.isIndexable,
      averagingTime: parameter.averagingTime,
      createdAt: parameter.createdAt,
      updatedAt: parameter.updatedAt,
      breakpoints: parameter.breakpoints.map((breakpoint) => ({
        id: breakpoint.id,
        cLow: Number(breakpoint.cLow),
        cHigh: Number(breakpoint.cHigh),
        iLow: breakpoint.indexRange.iLow,
        iHigh: breakpoint.indexRange.iHigh,
        category: breakpoint.indexRange.category,
        color: breakpoint.indexRange.color,
        description: breakpoint.indexRange.description,
        indexStandard: {
          id: breakpoint.indexRange.index.id,
          code: breakpoint.indexRange.index.code,
          name: breakpoint.indexRange.index.name,
        },
      })),
    };
  }

  async isUsed(parameterId: number): Promise<boolean> {
    const [sensorCount, rawCount, indexParameterCount, indexFinalCount] =
      await prisma.$transaction([
        prisma.masterSensor.count({
          where: { parameterId },
        }),

        prisma.transactionAirQualityRaw.count({
          where: {
            sensor: {
              parameterId,
            },
          },
        }),

        prisma.transactionAirQualityIndexParameter.count({
          where: {
            sensor: {
              parameterId,
            },
          },
        }),

        prisma.transactionAirQualityIndexFinal.count({
          where: {
            dominantPollutantId: parameterId,
          },
        }),
      ]);

    return (
      sensorCount > 0 ||
      rawCount > 0 ||
      indexParameterCount > 0 ||
      indexFinalCount > 0
    );
  }

  async deleteById(id: number): Promise<void> {
    await prisma.$transaction([
      prisma.masterParameterBreakpoint.deleteMany({
        where: { parameterId: id },
      }),
      prisma.masterParameter.delete({
        where: { id },
      }),
    ]);
  }
}
