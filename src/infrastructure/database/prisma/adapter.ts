import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { dbConfig } from '../../../config';

export const prismaAdapter = new PrismaMariaDb({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.name,
  connectionLimit: 5,
});
