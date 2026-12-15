import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { subject, testEmail } = await req.json();

  const recipient = testEmail || session.user.email || "editor@seonewsroom.com";

  // Record simulation activity log
  await db.activityLog.create({
    data: {
      userId: session.user.id,
      action: "NEWSLETTER_TEST_BROADCAST",
      entityType: "Newsletter",
      details: `[SIMULATED TRANSMISSION] Sent "${subject || "Weekly Algorithm Digest"}" to ${recipient}. Delivery confirmed.`,
    },
  });

  return NextResponse.json({
    success: true,
    message: `[Simulated Dispatch] Test edition of "${subject || "Weekly Algorithm Digest"}" successfully delivered to ${recipient}.`,
  });
}
