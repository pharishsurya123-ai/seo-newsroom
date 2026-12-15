"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  FolderTree,
  Tag,
  Image as ImageIcon,
  MessageSquare,
  Users2,
  TrendingUp,
  Wrench,
  Inbox,
  UserCheck,
  BarChart3,
  Settings,
  History,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Globe,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Posts & Articles", href: "/admin/posts", icon: FileText },
  { label: "AI Auto-Blogger", href: "/admin/ai-writer", icon: Sparkles },
  { label: "New Post Editor", href: "/admin/posts/new", icon: PenSquare },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Tags", href: "/admin/tags", icon: Tag },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Comments Queue", href: "/admin/comments", icon: MessageSquare },
  { label: "Subscribers", href: "/admin/subscribers", icon: Users2 },
  { label: "Update Tracker", href: "/admin/updates", icon: TrendingUp },
  { label: "Tools Manager", href: "/admin/tools", icon: Wrench },
  { label: "Messages Inbox", href: "/admin/messages", icon: Inbox },
  { label: "Users & Roles", href: "/admin/users", icon: UserCheck },
  { label: "Analytics Telemetry", href: "/admin/analytics", icon: BarChart3 },
  { label: "GSC Auto-Index Hub", href: "/admin/indexing", icon: Globe },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Activity Log", href: "/admin/activity", icon: History },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`bg-card border-r border-border transition-all duration-300 flex flex-col justify-between z-40 select-none ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Top Header */}
      <div>
        <div className="h-16 border-b border-border flex items-center justify-between px-4">
          {!collapsed ? (
            <Link href="/admin" className="flex items-baseline gap-1">
              <span className="font-serif font-black text-xl text-foreground">SEO</span>
              <span className="font-serif font-black text-xl text-accent">Admin</span>
            </Link>
          ) : (
            <span className="font-serif font-black text-lg text-accent mx-auto">S</span>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Links Navigation */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)] scrollbar-none">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-accent text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                } ${collapsed ? "justify-center px-0" : ""}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Return Link */}
      <div className="p-3 border-t border-border">
        <Link
          href="/"
          target="_blank"
          className={`flex items-center gap-2 p-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ${
            collapsed ? "justify-center p-2" : ""
          }`}
          title="Open Public Site"
        >
          <ExternalLink className="w-4 h-4 shrink-0 text-accent" />
          {!collapsed && <span>Open Public Site</span>}
        </Link>
      </div>
    </aside>
  );
}
