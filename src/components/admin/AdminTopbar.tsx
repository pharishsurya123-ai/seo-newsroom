"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import {
  Bell,
  Search,
  Sun,
  Moon,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  Inbox,
  MessageSquare,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface AdminTopbarProps {
  pendingCommentsCount?: number;
  unreadMessagesCount?: number;
}

interface NotificationItem {
  id: string;
  kind: "MESSAGE" | "COMMENT";
  type: string;
  title: string;
  subtitle: string;
  email: string;
  createdAt: string;
  realTimestamp: string;
  link: string;
}

export function AdminTopbar({
  pendingCommentsCount = 0,
  unreadMessagesCount = 0,
}: AdminTopbarProps) {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const [msgCount, setMsgCount] = useState(unreadMessagesCount);
  const [comCount, setComCount] = useState(pendingCommentsCount);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isPulsing, setIsPulsing] = useState(false);
  const prevCountRef = useRef(pendingCommentsCount + unreadMessagesCount);

  const totalNotifications = msgCount + comCount;

  // Real-time polling for reader submissions and comments
  useEffect(() => {
    let isMounted = true;

    const poll = async () => {
      try {
        const res = await fetch("/api/admin/notifications", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!isMounted) return;

        setMsgCount(data.unreadMessagesCount ?? 0);
        setComCount(data.pendingCommentsCount ?? 0);
        setNotifications(data.items || []);

        const newTotal = (data.unreadMessagesCount ?? 0) + (data.pendingCommentsCount ?? 0);
        if (newTotal > prevCountRef.current) {
          setIsPulsing(true);
          setTimeout(() => setIsPulsing(false), 8000);
        }
        prevCountRef.current = newTotal;
      } catch {}
    };

    poll();
    const interval = setInterval(poll, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  return (
    <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between z-30">
      {/* Search Bar Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={openSearch}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-muted-foreground hover:text-foreground transition-colors w-64 md:w-80"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search posts, tools, or settings...</span>
          <kbd className="ml-auto text-[10px] bg-muted border px-1 rounded font-mono">⌘K</kbd>
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Dark mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle dark mode"
        >
          {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Real-time Notifications Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className={`p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all relative ${
              isPulsing ? "ring-2 ring-accent scale-105" : ""
            }`}
            aria-label="Notifications"
          >
            <Bell className={`w-4 h-4 ${isPulsing ? "text-accent animate-bounce" : ""}`} />
            {totalNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-black flex items-center justify-center shadow-md animate-pulse">
                {totalNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card shadow-2xl p-3 z-50 space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between px-2 py-1 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Live Website Alerts
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Real-Time
                  </span>
                </div>
                <span className="text-[11px] font-bold text-accent">
                  {totalNotifications} Unread
                </span>
              </div>

              {/* Feed of Real-time submissions */}
              <div className="space-y-1.5 max-h-[350px] overflow-y-auto divide-y divide-border/40">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2 opacity-80" />
                    <span className="font-semibold text-foreground block">All Caught Up!</span>
                    <span>No unread reader submissions or pending comments.</span>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={item.link}
                      onClick={() => setShowNotifications(false)}
                      className="p-2.5 rounded-xl hover:bg-muted/60 transition-colors block text-left group"
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold text-foreground group-hover:text-accent transition-colors truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0 font-mono flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {item.realTimestamp.split("•")[1] || item.realTimestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-1 mb-1.5">
                        {item.subtitle}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono">
                        <span className="truncate max-w-[200px] text-slate-400">
                          {item.email}
                        </span>
                        <span className="text-accent group-hover:underline">View &rarr;</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              {/* Quick Navigation Links */}
              <div className="pt-2 border-t border-border grid grid-cols-2 gap-2 text-center">
                <Link
                  href="/admin/messages"
                  onClick={() => setShowNotifications(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Inbox className="w-3.5 h-3.5" />
                  <span>Inbox ({msgCount})</span>
                </Link>
                <Link
                  href="/admin/comments"
                  onClick={() => setShowNotifications(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Comments ({comCount})</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
              {session?.user?.name?.[0] || "A"}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-foreground leading-tight">
                {session?.user?.name || "Harish Surya"}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                {session?.user?.role || "ADMIN"}
              </div>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card shadow-xl p-2 z-50 space-y-1">
              <div className="px-3 py-2 border-b border-border text-xs">
                <div className="font-semibold text-foreground">{session?.user?.name}</div>
                <div className="text-muted-foreground truncate">{session?.user?.email}</div>
              </div>

              <Link
                href="/admin/settings"
                onClick={() => setShowUserMenu(false)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-muted text-foreground flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                <span>Site & Editorial Settings</span>
              </Link>

              <button
                onClick={() => signOut({ callbackUrl: "/admin/login" })}
                className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-rose-500/10 text-rose-600 flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
