import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CommentSchema } from "@/lib/validations";
import { sendCommentNotification } from "@/lib/email-service";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = CommentSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid comment submission" },
        { status: 400 }
      );
    }

    const { postId, authorName, authorEmail, authorWebsite, content, parentId } = result.data;

    // Verify post exists
    const post = await db.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Basic heuristic spam check
    const isSpam =
      content.toLowerCase().includes("viagra") ||
      content.toLowerCase().includes("casino") ||
      content.toLowerCase().includes("cheap backlinks") ||
      content.toLowerCase().includes("pbn");

    const comment = await db.comment.create({
      data: {
        postId,
        authorName: authorName.trim(),
        authorEmail: authorEmail.toLowerCase().trim(),
        authorWebsite: authorWebsite?.trim() || null,
        content: content.trim(),
        parentId: parentId || null,
        status: isSpam ? "SPAM" : "PENDING",
      },
    });

    await db.activityLog.create({
      data: {
        action: isSpam ? "SPAM_COMMENT_FLAGGED" : "NEW_COMMENT_SUBMITTED",
        entityType: "Comment",
        entityId: comment.id,
        details: `By ${authorName} on "${post.title.substring(0, 40)}..."`,
      },
    });

    if (!isSpam) {
      // Dispatch notification directly to pharishsurya123@gmail.com
      try {
        await sendCommentNotification({
          authorName: authorName.trim(),
          authorEmail: authorEmail.toLowerCase().trim(),
          content: content.trim(),
          postTitle: post.title,
          postSlug: post.slug,
          postType: post.type,
        });
      } catch (emailErr) {
        console.warn("[Comments API] Failed to send email alert:", emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      comment,
      message:
        "Thank you! Your comment has been submitted and queued for editorial moderation.",
    });
  } catch (error) {
    console.error("Comment submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit comment. Please try again." },
      { status: 500 }
    );
  }
}
