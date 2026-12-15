import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { postId, action = "delete" } = body;

    if (!postId) {
      return NextResponse.json({ error: "Post ID is required" }, { status: 400 });
    }

    const post = await db.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    if (action === "archive") {
      await db.post.update({
        where: { id: postId },
        data: { status: "ARCHIVED" },
      });
      await db.activityLog.create({
        data: {
          userId: (session.user as any)?.id || post.authorId,
          action: "AI_DRAFT_ARCHIVED",
          entityType: "Post",
          entityId: post.id,
          details: `Archived draft: "${post.title}"`,
        },
      });
      return NextResponse.json({ success: true, message: "Draft archived successfully" });
    } else {
      // Delete post relations
      await db.postTag.deleteMany({ where: { postId } });
      await db.comment.deleteMany({ where: { postId } });
      await db.post.delete({ where: { id: postId } });

      await db.activityLog.create({
        data: {
          userId: (session.user as any)?.id || post.authorId,
          action: "AI_DRAFT_REJECTED",
          entityType: "Post",
          entityId: post.id,
          details: `Rejected & deleted draft: "${post.title}"`,
        },
      });

      return NextResponse.json({ success: true, message: "Draft rejected and deleted successfully" });
    }
  } catch (err: any) {
    console.error("AI Reject Error:", err);
    return NextResponse.json({ error: err.message || "Failed to process rejection" }, { status: 500 });
  }
}
