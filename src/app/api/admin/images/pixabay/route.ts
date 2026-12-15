import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  searchPixabayImages,
  downloadAndOptimizeToWebp,
  buildSeoAltText,
  getUsedPixabayIds,
  PixabayApiHit,
} from "@/lib/pixabay";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/images/pixabay?q=...&excludeUsed=true
 * Server-side Pixabay image search for admins (never exposes PIXABAY_API_KEY to browser).
 */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() || "search engine analytics laptop";
  const excludeUsed = searchParams.get("excludeUsed") === "true";

  const excludeIds = excludeUsed ? await getUsedPixabayIds() : undefined;
  const result = await searchPixabayImages(query, {
    perPage: 18,
    excludeIds,
  });

  if (!result.ok) {
    const status = result.reason === "MISSING_API_KEY" ? 503 : 200;
    return NextResponse.json(
      {
        ok: false,
        reason: result.reason,
        error: result.errorMessage,
        hits: [],
      },
      { status }
    );
  }

  const hits = result.hits.map((h) => ({
    id: String(h.id),
    pageURL: h.pageURL,
    previewURL: h.previewURL,
    webformatURL: h.webformatURL,
    largeImageURL: h.largeImageURL,
    tags: h.tags,
    width: h.imageWidth || h.webformatWidth,
    height: h.imageHeight || h.webformatHeight,
    user: h.user,
    userId: h.user_id,
    attribution: `Photo by ${h.user} on Pixabay`,
  }));

  return NextResponse.json({ ok: true, hits });
}

/**
 * POST /api/admin/images/pixabay
 * Downloads selected Pixabay photo, optimizes to WebP, saves attribution & ID in DB,
 * and optionally attaches it directly as a post's featuredImage or PostImage record.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      hit,
      altText,
      postId,
      role = "featured",
      sectionHeading,
      sectionIndex = 0,
      topicOrHeading,
      focusKeyword,
    } = body;

    if (!hit || !hit.id || !(hit.largeImageURL || hit.webformatURL)) {
      return NextResponse.json({ error: "Valid Pixabay image hit is required" }, { status: 400 });
    }

    const pixabayHit: PixabayApiHit = {
      id: Number(hit.id),
      pageURL: hit.pageURL || `https://pixabay.com/photos/id-${hit.id}/`,
      type: "photo",
      tags: hit.tags || "",
      previewURL: hit.previewURL || hit.webformatURL,
      webformatURL: hit.webformatURL || hit.largeImageURL,
      webformatWidth: Number(hit.width || 1200),
      webformatHeight: Number(hit.height || 675),
      largeImageURL: hit.largeImageURL || hit.webformatURL,
      imageWidth: Number(hit.width || 1200),
      imageHeight: Number(hit.height || 675),
      user_id: Number(hit.userId || hit.user_id || 0),
      user: hit.user || "Pixabay Contributor",
    };

    const resolvedAlt =
      (altText && String(altText).trim().slice(0, 125)) ||
      buildSeoAltText({
        topicOrHeading: topicOrHeading || sectionHeading || pixabayHit.tags || "SEO Newsroom Guide",
        focusKeyword,
        pixabayTags: pixabayHit.tags,
      });

    const stored = await downloadAndOptimizeToWebp(pixabayHit, resolvedAlt);

    if (postId) {
      if (role === "featured") {
        await db.post.update({
          where: { id: postId },
          data: {
            featuredImage: stored.url,
            featuredImageAlt: resolvedAlt,
            featuredImageSource: "pixabay",
            featuredImageAttribution: stored.attribution,
            featuredPixabayId: String(pixabayHit.id),
          },
        });
        await db.postImage.deleteMany({
          where: { postId, role: "featured" },
        });
      }

      await db.postImage.create({
        data: {
          postId,
          role,
          sectionHeading: sectionHeading || null,
          sectionIndex: Number(sectionIndex) || 0,
          url: stored.url,
          sourceUrl: pixabayHit.pageURL,
          altText: resolvedAlt,
          pixabayId: String(pixabayHit.id),
          photographer: pixabayHit.user,
          photographerUrl: stored.photographerUrl,
          attribution: stored.attribution,
          source: "pixabay",
          width: stored.width,
          height: stored.height,
        },
      });
    }

    return NextResponse.json({
      success: true,
      image: {
        mediaAssetId: stored.mediaAssetId,
        url: stored.url,
        altText: resolvedAlt,
        pixabayId: String(pixabayHit.id),
        sourceUrl: pixabayHit.pageURL,
        photographer: pixabayHit.user,
        photographerUrl: stored.photographerUrl,
        attribution: stored.attribution,
        width: stored.width,
        height: stored.height,
        mimeType: stored.mimeType,
      },
    });
  } catch (err: any) {
    console.error("Pixabay save error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to optimize and save Pixabay image" },
      { status: 500 }
    );
  }
}
