import { PrismaClient } from '../generated/prisma/client';
import { prismaAdapter } from './adapter';

export const prisma = new PrismaClient({ adapter: prismaAdapter });
