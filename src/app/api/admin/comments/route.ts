import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";

  const comments = await db.comment.findMany({
    where: status !== "all" ? { status } : undefined,
    include: {
      post: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ comments });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status, replyContent, postId } = await req.json();

  if (status) {
    const updated = await db.comment.update({
      where: { id },
      data: { status },
    });

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: `COMMENT_${status}`,
        entityType: "Comment",
        entityId: id,
        details: `Updated comment status to ${status}`,
      },
    });

    return NextResponse.json({ success: true, comment: updated });
  }

  // If adding staff reply
  if (replyContent && postId) {
    const reply = await db.comment.create({
      data: {
        postId,
        parentId: id,
        authorName: session.user.name || "Newsroom Staff",
        authorEmail: session.user.email || "staff@seonewsroom.com",
        content: replyContent.trim(),
        status: "APPROVED",
      },
    });

    return NextResponse.json({ success: true, reply });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await db.comment.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
