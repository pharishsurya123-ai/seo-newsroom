import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cleanId = params.id.replace(/\.(webp|jpg|jpeg|png)$/i, "").split("--")[0];
    const asset = await db.mediaAsset.findUnique({
      where: { id: cleanId },
      select: {
        mimeType: true,
        webpData: true,
        sourceUrl: true,
      },
    });

    if (!asset) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    if (asset.webpData && asset.webpData.length > 0) {
      return new NextResponse(new Uint8Array(asset.webpData), {
        status: 200,
        headers: {
          "Content-Type": asset.mimeType || "image/webp",
          "Content-Length": String(asset.webpData.length),
          "Cache-Control": "public, max-age=31536000, immutable",
          "CDN-Cache-Control": "public, s-maxage=31536000, immutable",
          "Vercel-CDN-Cache-Control": "public, s-maxage=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    if (asset.sourceUrl && asset.sourceUrl.startsWith("http")) {
      return NextResponse.redirect(asset.sourceUrl, 302);
    }

    return NextResponse.json({ error: "Image payload unavailable" }, { status: 404 });
  } catch (err) {
    console.error("Serve media error:", err);
    return NextResponse.json({ error: "Failed to serve image" }, { status: 500 });
  }
}
