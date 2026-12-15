import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidateAndIndexPaths } from "@/lib/indexing";

export async function GET() {
  const settings = await db.setting.findMany();
  const map: Record<string, string> = {};
  settings.forEach((s) => {
    map[s.key] = s.value;
  });
  return NextResponse.json({ settings: map });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only administrators can alter site settings" }, { status: 403 });
  }

  try {
    const json = await req.json();

    for (const [key, value] of Object.entries(json)) {
      await db.setting.upsert({
        where: { key },
        create: { key, value: String(value) },
        update: { value: String(value) },
      });
    }

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE_SITE_SETTINGS",
        entityType: "Setting",
        details: "Modified global site configurations & ticker strings",
      },
    });

    await revalidateAndIndexPaths(["/", "/blog", "/news", "/updates", "/tamil", "/audit", "/tools"]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
