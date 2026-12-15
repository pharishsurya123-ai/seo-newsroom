import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ContactMessageSchema } from "@/lib/validations";
import { sendContactNotification } from "@/lib/email-service";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = ContactMessageSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid message submission" },
        { status: 400 }
      );
    }

    const data = result.data;

    const message = await db.contactMessage.create({
      data: {
        type: data.type,
        name: data.name.trim(),
        email: data.email.toLowerCase().trim(),
        subject: data.subject?.trim() || null,
        message: data.message.trim(),
        pitchTopic: data.pitchTopic?.trim() || null,
        sampleUrls: data.sampleUrls?.trim() || null,
        status: "UNREAD",
      },
    });

    await db.activityLog.create({
      data: {
        action: data.type === "WRITE_FOR_US" ? "PITCH_SUBMISSION" : "CONTACT_INQUIRY",
        entityType: "ContactMessage",
        entityId: message.id,
        details: `From ${data.name} (${data.email})`,
      },
    });

    // Dispatch notification directly to pharishsurya123@gmail.com
    try {
      await sendContactNotification({
        name: data.name.trim(),
        email: data.email.toLowerCase().trim(),
        subject: data.subject?.trim() || null,
        message: data.message.trim(),
        type: data.type,
        pitchTopic: data.pitchTopic?.trim() || null,
        sampleUrls: data.sampleUrls?.trim() || null,
      });
    } catch (emailErr) {
      console.warn("[Contact API] Failed to send email alert:", emailErr);
    }

    return NextResponse.json({
      success: true,
      message:
        data.type === "WRITE_FOR_US"
          ? "Thank you for your pitch! Our editorial desk will review your submission."
          : "Thank you for reaching out. A newsroom editor will respond shortly.",
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
