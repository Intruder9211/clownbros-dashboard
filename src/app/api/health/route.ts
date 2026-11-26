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
      await prisma.$queryRaw`SELECT 1`;
      const latency = Date.now() - start;

      return NextResponse.json({
        status: "connected",
        latencyMs: latency,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.warn(`Health check attempt ${attempts} failed:`, error instanceof Error ? error.message : "unknown");
      if (attempts < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1000));
      } else {
        return NextResponse.json(
          {
            status: "error",
            message: "Service temporarily unavailable.",
          },
          { status: 503 }
        );
      }
    }
  }
}
