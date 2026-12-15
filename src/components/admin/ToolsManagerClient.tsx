"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Wrench, CheckCircle2, XCircle, ExternalLink, Activity } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface ToolStatusItem {
  slug: string;
  name: string;
  active: boolean;
  usageCount: number;
  avgExecutionTimeMs: number;
}

export function ToolsManagerClient({ initialTools }: { initialTools: ToolStatusItem[] }) {
  const { success, error } = useToast();
  const [tools, setTools] = useState<ToolStatusItem[]>(initialTools);

  const toggleTool = async (slug: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;

    try {
      const res = await fetch("/api/admin/tools", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, active: nextStatus }),
      });
      if (!res.ok) throw new Error("Update failed");

      setTools((prev) =>
        prev.map((t) => (t.slug === slug ? { ...t, active: nextStatus } : t))
      );
      success(`${slug} ${nextStatus ? "enabled" : "disabled"} successfully!`);
    } catch {
      error("Failed to update tool status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
            <tr>
              <th className="p-4">SEO Utility</th>
              <th className="p-4">Permalink</th>
              <th className="p-4">Status</th>
              <th className="p-4">Total Invocations</th>
              <th className="p-4">Avg Execution Latency</th>
              <th className="p-4 text-right">Toggle Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {tools.map((tool) => (
              <tr key={tool.slug} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-bold text-foreground text-sm flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-accent" />
                  <span>{tool.name}</span>
                </td>
                <td className="p-4 font-mono text-muted-foreground">
                  <Link
                    href={`/tools/${tool.slug}`}
                    target="_blank"
                    className="hover:text-accent hover:underline inline-flex items-center gap-1"
                  >
                    <span>/tools/{tool.slug}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
                <td className="p-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      tool.active
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-rose-500/10 text-rose-600"
                    }`}
                  >
                    {tool.active ? "Enabled" : "Disabled"}
                  </span>
                </td>
                <td className="p-4 font-mono font-bold text-foreground">
                  {tool.usageCount.toLocaleString()}
                </td>
                <td className="p-4 font-mono text-muted-foreground">
                  {tool.avgExecutionTimeMs > 0 ? `${tool.avgExecutionTimeMs} ms` : "Instant (Client-side)"}
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => toggleTool(tool.slug, tool.active)}
                    className={`px-3 py-1 rounded-lg font-semibold text-xs transition-colors ${
                      tool.active
                        ? "border border-border bg-card hover:bg-rose-500/10 text-rose-600"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    {tool.active ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
