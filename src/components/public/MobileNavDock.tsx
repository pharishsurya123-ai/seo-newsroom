"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, BookOpen, Wrench, Search, Bookmark } from "lucide-react";

export function MobileNavDock() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      setSavedCount(saved.length);
    } catch {}

    const handleStorage = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
        setSavedCount(saved.length);
      } catch {}
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [pathname]);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  const DOCK_ITEMS = [
    { label: "Home", href: "/", icon: Home, exact: true },
    { label: "News", href: "/news", icon: Newspaper },
    { label: "Blog", href: "/blog", icon: BookOpen },
    { label: "Tools", href: "/tools", icon: Wrench },
    { label: "Search", action: openSearch, icon: Search, isAction: true },
    { label: "Saved", href: "/saved", icon: Bookmark, badge: savedCount },
  ];

  // Don't render inside admin pages
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-3 left-4 right-4 z-50 pointer-events-auto"
    >
      <div className="mx-auto max-w-md bg-card/90 backdrop-blur-xl border border-border/80 shadow-2xl rounded-full px-4 py-2 flex items-center justify-around">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : item.href && pathname.startsWith(item.href);

          if (item.isAction) {
            return (
              <button
                key={item.label}
                onClick={item.action}
                className="flex flex-col items-center justify-center py-1 px-2 text-muted-foreground hover:text-accent transition-colors"
                aria-label="Open Instant Search"
              >
                <div className="relative p-1.5 rounded-full hover:bg-muted transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 leading-none">
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href!}
              className={`flex flex-col items-center justify-center py-1 px-2 transition-all relative ${
                isActive ? "text-accent scale-105" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div
                className={`relative p-1.5 rounded-full transition-colors ${
                  isActive ? "bg-accent/15 text-accent" : "hover:bg-muted"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[9px] font-black flex items-center justify-center shadow-sm">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 leading-none ${isActive ? "font-bold text-accent" : "font-medium"}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-accent mt-0.5" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
