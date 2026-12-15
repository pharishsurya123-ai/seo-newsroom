import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { db } from "@/lib/db";

export const maxDuration = 20;

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const format = String(formData.get("format") || "webp").toLowerCase();
    const targetKb = Number(formData.get("targetKb") || "0");
    const qualityInput = Number(formData.get("quality") || "80");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "Please upload an image file." }, { status: 400 });
    }
    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json({ error: "Max upload size is 6MB." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const allowedFormat = ["webp", "jpeg", "png", "avif"].includes(format) ? format : "webp";

    const encode = async (q: number, scaleWidth?: number) => {
      let pipe = sharp(inputBuffer);
      if (scaleWidth) {
        pipe = pipe.resize({ width: scaleWidth, withoutEnlargement: true });
      }
      if (allowedFormat === "jpeg") return pipe.jpeg({ quality: q, mozjpeg: true }).toBuffer();
      if (allowedFormat === "png") return pipe.png({ quality: q, compressionLevel: 9 }).toBuffer();
      if (allowedFormat === "avif") return pipe.avif({ quality: q }).toBuffer();
      return pipe.webp({ quality: q }).toBuffer();
    };

    let q = Math.min(Math.max(qualityInput || 80, 10), 100);
    let outBuffer = await encode(q);

    // If user picked a target KB preset (e.g. 20KB, 50KB, 100KB), iteratively step down quality & dimensions
    if (targetKb > 0) {
      const targetBytes = targetKb * 1024;
      const meta = await sharp(inputBuffer).metadata();
      let width = meta.width || 1200;
      for (const tryQ of [75, 55, 38, 25, 15]) {
        if (outBuffer.length <= targetBytes) break;
        outBuffer = await encode(tryQ, width);
      }
      while (outBuffer.length > targetBytes && width > 240) {
        width = Math.round(width * 0.75);
        outBuffer = await encode(25, width);
      }
    }

    const outMeta = await sharp(outBuffer).metadata();

    try {
      await db.toolUsage.create({
        data: { toolSlug: "image-compressor", executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        format: allowedFormat,
        mimeType: `image/${allowedFormat}`,
        originalBytes: file.size,
        compressedBytes: outBuffer.length,
        savedPercent: Math.max(0, Math.round(((file.size - outBuffer.length) / file.size) * 100)),
        width: outMeta.width || 0,
        height: outMeta.height || 0,
        base64DataUrl: `data:image/${allowedFormat};base64,${outBuffer.toString("base64")}`,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Image processing failed." }, { status: 500 });
  }
}
