import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import prismaClientModule from "../../generated/prisma/index.js";

const { PrismaClient } = prismaClientModule;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export default prisma;
