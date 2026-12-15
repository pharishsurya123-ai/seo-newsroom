import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { postId, path, referrer } = await req.json();

    const userAgent = req.headers.get("user-agent") || "";
    let deviceType = "desktop";
    if (/mobile/i.test(userAgent)) deviceType = "mobile";
    else if (/tablet|ipad/i.test(userAgent)) deviceType = "tablet";

    // 1. Record PageView
    await db.pageView.create({
      data: {
        postId: postId || null,
        path: path || "/",
        referrer: referrer || null,
        userAgent: userAgent.substring(0, 250),
        deviceType,
      },
    });

    // 2. Increment post view count if postId is given
    if (postId) {
      await db.post.update({
        where: { id: postId },
        data: { views: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    // Fail silently for analytics tracking
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
