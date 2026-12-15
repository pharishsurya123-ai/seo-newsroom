import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [unreadMessages, pendingComments, recentMessages, recentComments] = await Promise.all([
      db.contactMessage.count({ where: { status: "UNREAD" } }),
      db.comment.count({ where: { status: "PENDING" } }),
      db.contactMessage.findMany({
        where: { status: "UNREAD" },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      db.comment.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          post: {
            select: { title: true, slug: true },
          },
        },
      }),
    ]);

    const formattedMessages = recentMessages.map((m) => {
      const d = new Date(m.createdAt);
      const timeStr = d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      const dateStr = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return {
        id: m.id,
        kind: "MESSAGE",
        type: m.type,
        title:
          m.type === "FOOTER_SUBSCRIBE"
            ? `📬 Footer Reader: ${m.email}`
            : m.type === "WRITE_FOR_US"
            ? `✍️ Contributor Pitch: ${m.name}`
            : `📩 Inquiry: ${m.name}`,
        subtitle: m.type === "FOOTER_SUBSCRIBE" ? "Subscribed from website footer newsletter" : m.message.substring(0, 50) + "...",
        email: m.email,
        createdAt: m.createdAt,
        realTimestamp: `${dateStr} • ${timeStr}`,
        link: "/admin/messages",
      };
    });

    const formattedComments = recentComments.map((c) => {
      const d = new Date(c.createdAt);
      const timeStr = d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      const dateStr = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return {
        id: c.id,
        kind: "COMMENT",
        type: "COMMENT",
        title: `💬 Comment: ${c.authorName}`,
        subtitle: `On: "${c.post.title.substring(0, 40)}..."`,
        email: c.authorEmail,
        createdAt: c.createdAt,
        realTimestamp: `${dateStr} • ${timeStr}`,
        link: "/admin/comments",
      };
    });

    // Merge and sort by createdAt descending
    const allRecent = [...formattedMessages, ...formattedComments].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      unreadMessagesCount: unreadMessages,
      pendingCommentsCount: pendingComments,
      totalUnread: unreadMessages + pendingComments,
      items: allRecent,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Notifications API error:", err);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}
