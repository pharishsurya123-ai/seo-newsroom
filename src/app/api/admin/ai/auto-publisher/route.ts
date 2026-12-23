import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runLiveTrendsAutoPublish, type PublishSlot } from "@/lib/live-trends-publisher";
import { sendCronAlertNotification } from "@/lib/email-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Helper to verify auth (supports Vercel Cron, Session, or Secret Token)
async function isAuthorized(req: NextRequest) {
  if (
    req.headers.get("x-vercel-cron") ||
    req.headers.get("user-agent")?.toLowerCase().includes("vercel-cron")
  ) {
    return true;
  }

  const session = await getServerSession(authOptions);
  if (session?.user) return true;

  const authHeader = req.headers.get("authorization");
  const secretKey =
    process.env.CRON_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "seonewsroom-secret-jwt-key-2026-production";
  if (authHeader && authHeader.replace(/^Bearer\s+/i, "") === secretKey) {
    return true;
  }

  const querySecret = req.nextUrl.searchParams.get("secret");
  if (querySecret && querySecret === secretKey) {
    return true;
  }

  return false;
}

export async function GET(req: NextRequest) {
  return handleAutoPublish(req);
}

export async function POST(req: NextRequest) {
  return handleAutoPublish(req);
}

async function handleAutoPublish(req: NextRequest) {
  let count = 1;
  let slot: PublishSlot = "default";
  try {
    const authorized = await isAuthorized(req);
    if (!authorized) {
      return NextResponse.json(
        { error: "Unauthorized. Provide session or valid Bearer / secret token." },
        { status: 401 }
      );
    }

    try {
      const qSlot = req.nextUrl.searchParams.get("slot");
      if (qSlot === "morning" || qSlot === "afternoon" || qSlot === "evening" || qSlot === "night") {
        slot = qSlot;
      }
      if (req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        if (body.count) count = Math.min(Number(body.count) || 1, 4);
        if (
          body.slot === "morning" ||
          body.slot === "afternoon" ||
          body.slot === "evening" ||
          body.slot === "night"
        ) {
          slot = body.slot;
        }
      } else {
        const qCount = req.nextUrl.searchParams.get("count");
        if (qCount) count = Math.min(Number(qCount) || 1, 4);
      }
    } catch {}

    const result = await runLiveTrendsAutoPublish(count, slot);

    if (result.publishedCount > 0) {
      try {
        revalidatePath("/");
        revalidatePath("/news");
        revalidatePath("/blog");
      } catch {}
    } else {
      await Promise.race([
        sendCronAlertNotification({
          slot,
          requestedCount: count,
          publishedCount: result.publishedCount,
          errorMessage:
            result.errors[0] ||
            "Auto-publisher completed with 0 published articles (check draft holds, Pixabay, or Groq API).",
          details: result.errors,
        }),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    }

    return NextResponse.json({
      success: true,
      slot,
      publishedCount: result.publishedCount,
      requestedCount: count,
      trendsDiscovered: result.trendsDiscovered,
      articles: result.articles,
      errors: result.errors,
      message: `Cloud Auto-Publisher generated and published ${result.publishedCount} live Google Trends & keyword-researched articles into Neon Postgres!`,
    });
  } catch (err: any) {
    console.error("Cloud Auto-publisher error:", err);
    await Promise.race([
      sendCronAlertNotification({
        slot,
        requestedCount: count,
        publishedCount: 0,
        errorMessage: err?.message || "Auto-publishing batch failed",
      }),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
    return NextResponse.json(
      { error: err.message || "Auto-publishing batch failed" },
      { status: 500 }
    );
  }
}
