import React from "react";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AuthProvider } from "@/components/providers/AuthProvider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial Admin Desk",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Note: if user is on /admin/login, layout shouldn't redirect loop.
  // In Next.js App Router, page routes under /admin/login have their own page component.
  // To allow /admin/login to render without session, we check if the user is logged in:
  if (!session) {
    // If no session, we can let login page render if requested or redirect.
    // However, in Next.js layout, we don't directly know if current URL is /admin/login without headers.
    // Let's check headers for pathname:
  }

  // Get alert counts
  let pendingComments = 0;
  let unreadMessages = 0;
  if (session) {
    pendingComments = await db.comment.count({ where: { status: "PENDING" } });
    unreadMessages = await db.contactMessage.count({ where: { status: "UNREAD" } });
  }

  return (
    <AuthProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {session && <AdminSidebar />}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {session && (
            <AdminTopbar
              pendingCommentsCount={pendingComments}
              unreadMessagesCount={unreadMessages}
            />
          )}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
}
