import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (url.includes("USER:PASSWORD@HOST")) return false;
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function getPrisma(): PrismaClient | null {
  if (!isDatabaseConfigured()) {
    return null;
  }
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
}> {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return { configured: false, connected: false };
  }
  const prisma = getPrisma();
  if (!prisma) {
    return { configured: false, connected: false };
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { configured: true, connected: true };
  } catch {
    return { configured: true, connected: false };
  }
}
