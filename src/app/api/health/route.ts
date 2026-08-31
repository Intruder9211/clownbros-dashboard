import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();
  let attempts = 0;
  const maxAttempts = 2;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      // Ping Neon serverless database
      await prisma.$queryRaw`SELECT 1`;
      const latency = Date.now() - start;

      return NextResponse.json({
        status: "connected",
        database: "Neon PostgreSQL",
        latencyMs: latency,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.warn(`Health check attempt ${attempts} failed:`, error?.message || error);
      if (attempts < maxAttempts) {
        // Wait 1s before retrying to allow Neon compute to wake up
        await new Promise((r) => setTimeout(r, 1000));
      } else {
        return NextResponse.json(
          {
            status: "error",
            message: "Database ping failed. Neon compute may be starting up.",
            error: error instanceof Error ? error.message : String(error),
          },
          { status: 503 }
        );
      }
    }
  }
}
