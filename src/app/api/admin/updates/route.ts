import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { UpdateEntrySchema } from "@/lib/validations";
import { revalidateAndIndexPaths } from "@/lib/indexing";

export async function GET() {
  const updates = await db.updateEntry.findMany({
    orderBy: { releaseDate: "desc" },
  });
  return NextResponse.json({ updates });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const result = UpdateEntrySchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0]?.message }, { status: 400 });
    }

    const { name, slug, releaseDate, type, status, target, impactSummary, fullAnalysis, officialUrl } = result.data;

    const entry = await db.updateEntry.create({
      data: {
        name,
        slug,
        releaseDate: new Date(releaseDate),
        type,
        status,
        target,
        impactSummary,
        fullAnalysis: fullAnalysis || null,
        officialUrl: officialUrl || null,
      },
    });

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_UPDATE_ENTRY",
        entityType: "UpdateEntry",
        entityId: entry.id,
        details: `Added algorithm tracker event: "${name}"`,
      },
    });

    await revalidateAndIndexPaths(["/", "/updates", `/updates/${entry.slug}`]);

    return NextResponse.json({ success: true, update: entry });
  } catch (error) {
    return NextResponse.json({ error: "Slug might already exist." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, name, slug, releaseDate, type, status, target, impactSummary, fullAnalysis, officialUrl } = await req.json();

  const updated = await db.updateEntry.update({
    where: { id },
    data: {
      name,
      slug,
      releaseDate: releaseDate ? new Date(releaseDate) : undefined,
      type,
      status,
      target,
      impactSummary,
      fullAnalysis,
      officialUrl,
    },
  });

  await revalidateAndIndexPaths(["/", "/updates", ...(updated.slug ? [`/updates/${updated.slug}`] : [])]);

  return NextResponse.json({ success: true, update: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await db.updateEntry.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
