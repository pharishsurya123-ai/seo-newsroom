import React from "react";
import Link from "next/link";
import { Layers, ArrowRight, Compass, Wrench, Clock, Star } from "lucide-react";
import type { TopicClusterData } from "@/lib/topic-clusters";

interface TopicClusterBoxProps {
  cluster: TopicClusterData;
  isTamil?: boolean;
}

export function TopicClusterBox({ cluster, isTamil = false }: TopicClusterBoxProps) {
  if (!cluster.pillarPost && cluster.spokePosts.length === 0) return null;

  return (
    <section
      aria-label={`${cluster.categoryName} Topic Cluster Navigation`}
      className={`my-8 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5 ${
        isTamil ? "font-tamil" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent">
            <Layers className="w-3.5 h-3.5" />
            <span>
              {isTamil
                ? `${cluster.categoryName} தலைப்புத் தொகுப்பு (Topic Cluster)`
                : `${cluster.categoryName} Topic Cluster Hub`}
            </span>
          </div>
          <h2 className="font-serif font-black text-lg sm:text-xl text-foreground tracking-tight">
            {isTamil
              ? `இந்தத் தலைப்பில் ${cluster.totalInCluster} முழுமையான வழிகாட்டிகள்`
              : `Continue Exploring This ${cluster.categoryName} Cluster (${cluster.totalInCluster} Guides)`}
          </h2>
        </div>

        <Link
          href={cluster.hubHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline shrink-0"
        >
          <span>{isTamil ? "அனைத்தையும் காண்க" : "View Complete Cluster Hub"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Pillar Guide Spotlight */}
      {cluster.pillarPost && (
        <div className="rounded-xl border border-accent/25 bg-accent/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent">
              <Star className="w-3 h-3 fill-accent" />
              <span>
                {cluster.isCurrentPillar
                  ? isTamil
                    ? "நீங்கள் முதன்மைக் கட்டுரையைப் படிக்கிறீர்கள் (Cluster Pillar)"
                    : "You Are Reading the Cluster Pillar Guide"
                  : isTamil
                  ? "முதன்மை வழிகாட்டி (Cluster Pillar)"
                  : "Core Pillar Guide in This Cluster"}
              </span>
            </div>
            {cluster.isCurrentPillar ? (
              <p className="font-serif font-bold text-sm sm:text-base text-foreground leading-snug">
                {cluster.pillarPost.title}
              </p>
            ) : (
              <Link
                href={cluster.pillarPost.href}
                className="block font-serif font-bold text-sm sm:text-base text-foreground hover:text-accent transition-colors leading-snug"
              >
                {cluster.pillarPost.title}
              </Link>
            )}
          </div>

          {!cluster.isCurrentPillar && (
            <Link
              href={cluster.pillarPost.href}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-bold shrink-0 self-start sm:self-center transition-colors"
            >
              <span>{isTamil ? "படிக்க" : "Read Pillar"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Related Spoke Guides Grid */}
      {cluster.spokePosts.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <Compass className="w-3.5 h-3.5 text-accent" />
            <span>
              {isTamil ? "தொடர்புடைய கட்டுரைகள் (Cluster Spokes)" : "Related Guides in This Topic Cluster"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cluster.spokePosts.map((spoke) => (
              <Link
                key={spoke.id}
                href={spoke.href}
                className="group p-3.5 rounded-xl border border-border bg-background/60 hover:border-accent/60 hover:bg-muted/30 transition-all flex flex-col justify-between gap-2"
              >
                <span className="font-serif font-bold text-sm text-foreground group-hover:text-accent transition-colors leading-snug line-clamp-2">
                  {spoke.title}
                </span>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {spoke.readTime} min read
                  </span>
                  <span className="text-accent font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Cluster Tools Strip */}
      {cluster.clusterTools.length > 0 && (
        <div className="pt-3 border-t border-border/80 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
            <Wrench className="w-3 h-3 text-accent" />
            Cluster Tools:
          </span>
          {cluster.clusterTools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary hover:bg-accent hover:text-white text-foreground transition-colors"
            >
              {tool.label}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
