import React, { Suspense } from "react";
import { TopBar } from "@/components/public/TopBar";
import { Navbar } from "@/components/public/Navbar";
import { BreakingTicker } from "@/components/public/BreakingTicker";
import { Footer } from "@/components/public/Footer";
import { MobileNavDock } from "@/components/public/MobileNavDock";
import { ReadingProgressBar } from "@/components/public/ReadingProgressBar";
import { FestivalMascot } from "@/components/public/FestivalMascot";
import { db } from "@/lib/db";

export const revalidate = 300;

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch breaking news articles for ticker
  const breakingPosts = await db.post.findMany({
    where: {
      status: "PUBLISHED",
      breaking: true,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      type: true,
    },
    orderBy: { publishedAt: "desc" },
    take: 8,
  });

  return (
    <div className="flex flex-col min-h-screen relative pb-16 md:pb-0">
      <ReadingProgressBar />
      <div className="sticky top-0 z-[60] w-full print:hidden">
        <TopBar />
        <Navbar />
      </div>
      <BreakingTicker items={breakingPosts} />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileNavDock />
      <Suspense fallback={null}>
        <FestivalMascot />
      </Suspense>
    </div>
  );
}
