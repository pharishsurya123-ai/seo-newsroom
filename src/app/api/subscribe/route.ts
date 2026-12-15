import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SubscriberSchema } from "@/lib/validations";
import { sendSubscriberNotification } from "@/lib/email-service";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = SubscriberSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const { email, source } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const dateFormatted = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const exactTimestampStr = `${dateFormatted} at ${timeFormatted}`;

    // Always create a ContactMessage entry so it displays in Website Admin Inbox (/admin/messages) & Real-time Topbar Alerts
    await db.contactMessage.create({
      data: {
        type: "FOOTER_SUBSCRIBE",
        name: normalizedEmail.split("@")[0] || "Blog Reader",
        email: normalizedEmail,
        subject: `📬 Blog Reader Subscribed: ${normalizedEmail}`,
        message: `A blog reader just submitted their email in the website footer after reading articles on SEO Newsroom.\n\n• Reader Email: ${normalizedEmail}\n• Form Location: Website Footer (The Daily Algorithm Dispatch)\n• Real Submission Timestamp: ${exactTimestampStr}\n• Status: Active Subscriber`,
        status: "UNREAD",
        createdAt: now,
      },
    });

    // Upsert subscriber
    const existing = await db.subscriber.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      if (existing.status === "UNSUBSCRIBED") {
        await db.subscriber.update({
          where: { id: existing.id },
          data: { status: "ACTIVE", source },
        });
      }

      // Record activity log for existing subscriber re-submission
      await db.activityLog.create({
        data: {
          action: "SUBSCRIBER_FOOTER_RESUBMIT",
          entityType: "Subscriber",
          entityId: existing.id,
          details: `Reader ${normalizedEmail} submitted footer form at ${exactTimestampStr}`,
        },
      });

      // Dispatch notification
      try {
        await sendSubscriberNotification({
          email: normalizedEmail,
          source: source || "footer",
        });
      } catch (err) {}

      return NextResponse.json({
        success: true,
        message: "You are already subscribed to SEO Newsroom! We logged your submission.",
      });
    }

    const newSub = await db.subscriber.create({
      data: {
        email: normalizedEmail,
        source: source || "website",
        status: "ACTIVE",
      },
    });

    // Record activity log
    await db.activityLog.create({
      data: {
        action: "NEW_SUBSCRIBER",
        entityType: "Subscriber",
        entityId: newSub.id,
        details: `Subscribed with email ${normalizedEmail} from ${source} at ${exactTimestampStr}`,
      },
    });

    // Dispatch subscriber notification to pharishsurya123@gmail.com
    try {
      await sendSubscriberNotification({
        email: normalizedEmail,
        source: source || "website",
      });
    } catch (emailErr) {
      console.warn("[Subscribe API] Failed to send email alert:", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: "Successfully subscribed to the Daily Algorithm Dispatch!",
    });
  } catch (error) {
    console.error("Subscription error:", error);
    return NextResponse.json(
      { error: "Could not process subscription. Please try again." },
      { status: 500 }
    );
  }
}
