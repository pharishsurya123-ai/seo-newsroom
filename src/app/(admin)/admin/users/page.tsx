import React from "react";
import { db } from "@/lib/db";
import { UsersManager } from "@/components/admin/UsersManager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      bio: true,
      createdAt: true,
      _count: { select: { posts: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Authors & Staff Access Roles
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Manage journalistic credentials and enforce role-based permissions (Admin, Editor, Author).
        </p>
      </div>

      <UsersManager initialUsers={users} />
    </div>
  );
}
