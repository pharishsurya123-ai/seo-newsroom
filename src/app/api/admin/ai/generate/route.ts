import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateSeoArticle } from "@/lib/groq-generator";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      topic,
      focusKeyword,
      categorySlug,
      type = "BLOG",
      isTamil = false,
      autoPublish = true,
      featured = false,
      breaking = false,
    } = body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json({ error: "Article topic is required" }, { status: 400 });
    }

    const article = await generateSeoArticle({
      topic: topic.trim(),
      focusKeyword: focusKeyword ? focusKeyword.trim() : undefined,
      categorySlug: categorySlug || undefined,
      type: type === "NEWS" ? "NEWS" : "BLOG",
      isTamil: Boolean(isTamil),
      authorId: (session.user as any)?.id,
      autoPublish: Boolean(autoPublish),
      featured: Boolean(featured),
      breaking: Boolean(breaking),
    });

    return NextResponse.json({
      success: true,
      message: autoPublish
        ? `"${article.title}" generated and published LIVE on the website!`
        : `"${article.title}" generated and placed in review queue.`,
      article,
    });
  } catch (err: any) {
    console.error("AI Generation Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate article with Groq" },
      { status: 500 }
    );
  }
}
