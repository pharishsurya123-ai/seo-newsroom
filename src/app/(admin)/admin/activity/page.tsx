import React from "react";
import { db } from "@/lib/db";
import { History, Activity, User, ShieldCheck } from "lucide-react";
import { formatDate, formatRelativeDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminActivityLogPage() {
  const logs = await db.activityLog.findMany({
    include: {
      user: { select: { name: true, email: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          System & Editorial Activity Log
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Immutable audit record of all editorial updates, comment approvals, and administrative actions.
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
            <tr>
              <th className="p-4">Action Event</th>
              <th className="p-4">Staff Member</th>
              <th className="p-4">Entity Type</th>
              <th className="p-4">Details</th>
              <th className="p-4 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-mono font-bold text-foreground">
                  {log.action}
                </td>
                <td className="p-4">
                  {log.user ? (
                    <div>
                      <span className="font-semibold text-foreground block">{log.user.name}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{log.user.role}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground italic">System Worker</span>
                  )}
                </td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded bg-muted font-bold text-[10px]">
                    {log.entityType}
                  </span>
                </td>
                <td className="p-4 text-muted-foreground max-w-xs truncate" title={log.details || ""}>
                  {log.details || "—"}
                </td>
                <td className="p-4 text-right text-muted-foreground whitespace-nowrap">
                  {formatRelativeDate(log.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
