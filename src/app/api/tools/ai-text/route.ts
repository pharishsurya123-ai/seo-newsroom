import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const maxDuration = 25;

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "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";

function computeStylometrics(text: string) {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);
  const lengths = sentences.map((s) => s.split(/\s+/).length);
  const avg = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance =
    lengths.length > 1
      ? lengths.reduce((acc, l) => acc + Math.pow(l - avg, 2), 0) / lengths.length
      : 0;
  const burstiness = Math.round(Math.sqrt(variance) * 10) / 10;
  const words = text.toLowerCase().match(/[a-z]{3,}/g) || [];
  const lexicalDiversity = words.length ? Math.round((new Set(words).size / words.length) * 100) : 0;
  return { sentenceCount: sentences.length, avgSentenceLength: Math.round(avg), burstiness, lexicalDiversity };
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const body = await req.json();
    const validModes = ["grammar", "rewrite", "summarize", "humanize", "ai-detect", "ai-write"];
    const mode = validModes.includes(body?.mode) ? body.mode : "grammar";
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const keyword = typeof body?.keyword === "string" ? body.keyword.trim() : "";

    if (!text || text.length < 10 || text.length > 7000) {
      return NextResponse.json({ error: "Please provide between 10 and 7,000 characters." }, { status: 400 });
    }

    const promptByMode: Record<string, string> = {
      grammar:
        "Fix all grammar, punctuation, spelling, and awkward phrasing while preserving the author's meaning and SEO keywords. Also list up to 4 concise fixes applied.",
      rewrite: `Paraphrase and improve readability cleanly for human engagement and Google Helpful Content guidelines while preserving natural inclusion of the target keyword "${
        keyword || "core topic"
      }".`,
      summarize:
        "Produce a crisp 40-50 word AEO/AI-Overviews direct-answer summary followed by 4 concise bullet-point key takeaways.",
      humanize: `Rewrite this text so it reads naturally like an experienced human engineer/journalist—varying sentence rhythm, eliminating robotic AI clichés ("in today's fast-paced world", "delve into", "tapestry"), while keeping "${
        keyword || "key technical terms"
      }" intact.`,
      "ai-detect":
        "Analyze this writing's stylometry, repetitive phrasing, generic transitions, and specificity. Output: 1) Verdict (Likely Human / Mixed Editorial / Likely AI-Assisted), 2) Estimated AI-Pattern Percentage (e.g., 65%), and 3) 4 concrete observations.",
      "ai-write": `Write a deeply practical, high-ranking SEO article section (500-700 words) on the topic "${text}" targeting primary keyword "${
        keyword || text
      }". Use clear H2/H3 subheadings, bullet points, and actionable steps in clean plain text or simple headings.`,
    };

    const models = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
    let outputText = "";

    for (const model of models) {
      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: `You are an expert SEO Editor. ${promptByMode[mode]} Return clean readable plain text.`,
            },
            { role: "user", content: text },
          ],
          temperature: mode === "ai-detect" ? 0.2 : 0.45,
          max_tokens: 2000,
        }),
      });
      if (res.status === 429 || !res.ok) continue;
      const data = await res.json();
      outputText = data?.choices?.[0]?.message?.content?.trim() || "";
      if (outputText) break;
    }

    if (!outputText) {
      return NextResponse.json({ error: "AI engine is busy, please try again in a few seconds." }, { status: 503 });
    }

    try {
      await db.toolUsage.create({
        data: { toolSlug: mode === "grammar" || mode === "rewrite" || mode === "summarize" ? "ai-content-tools" : mode, executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        mode,
        inputWords: text.split(/\s+/).filter(Boolean).length,
        outputWords: outputText.split(/\s+/).filter(Boolean).length,
        stylometrics: mode === "ai-detect" ? computeStylometrics(text) : undefined,
        result: outputText,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Text processing failed." }, { status: 500 });
  }
}
