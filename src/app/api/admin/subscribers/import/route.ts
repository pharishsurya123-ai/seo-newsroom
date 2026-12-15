import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { emails } = await req.json();
    if (!emails || !Array.isArray(emails)) {
      return NextResponse.json({ error: "Invalid emails array" }, { status: 400 });
    }

    let importedCount = 0;
    for (const email of emails) {
      const clean = String(email).trim().toLowerCase();
      if (!clean || !clean.includes("@")) continue;

      try {
        await db.subscriber.upsert({
          where: { email: clean },
          create: { email: clean, source: "csv_import", status: "ACTIVE" },
          update: { status: "ACTIVE" },
        });
        importedCount++;
      } catch {
        // ignore duplicate
      }
    }

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "IMPORT_SUBSCRIBERS",
        entityType: "Subscriber",
        details: `Imported ${importedCount} subscribers via CSV`,
      },
    });

    return NextResponse.json({ success: true, count: importedCount });
  } catch (error) {
    return NextResponse.json({ error: "Failed to import subscribers" }, { status: 500 });
  }
}
