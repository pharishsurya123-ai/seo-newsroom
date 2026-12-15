"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { NewsroomWordmark } from "@/components/public/NewsroomWordmark";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";
import {
  Menu,
  X,
  ChevronDown,
  Wrench,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Search,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Site Audit", href: "/audit", badge: "FREE" },
  { label: "Google Updates", href: "/category/google-updates" },
  { label: "Technical SEO", href: "/category/technical-seo" },
  { label: "AI Search", href: "/category/ai-search" },
  { label: "Content & On-Page", href: "/category/content-on-page" },
  { label: "Case Studies", href: "/category/case-studies" },
  { label: "Blog", href: "/blog" },
  { label: "Tamil தமிழ்", href: "/tamil", isTamil: true },
];

const MEGA_MENU_GROUPS = [
  {
    heading: "SEO & Authority",
    items: [
      { name: "Full SEO Site Audit", href: "/audit", desc: "10-Area Crawler & PDF Dossier" },
      { name: "Live SEO Checker", href: "/tools/seo-checker", desc: "Page score & meta tags" },
      { name: "DA / PA Authority Checker", href: "/tools/domain-authority-checker", desc: "Tranco, RDAP, citations & Moz" },
      { name: "Backlink Live Verifier", href: "/tools/backlink-checker", desc: "Public links & Dofollow check" },
      { name: "Broken Link Scanner", href: "/tools/broken-link-checker", desc: "Catch 404/410 dead links" },
      { name: "Redirect Chain Checker", href: "/tools/redirect-checker", desc: "Trace 301/302 hops & loops" },
    ],
  },
  {
    heading: "Keywords, Domain & AI",
    items: [
      { name: "Keyword Research Miner", href: "/tools/keyword-research", desc: "Google, YouTube & AEO clusters" },
      { name: "Domain Age & Wayback", href: "/tools/domain-age-checker", desc: "IANA RDAP & archive history" },
      { name: "DNS & Hosting Lookup", href: "/tools/dns-hosting-checker", desc: "A/MX/NS/TXT & IP/ASN info" },
      { name: "XML Sitemap Generator", href: "/tools/xml-sitemap-generator", desc: "Crawl live & export XML" },
      { name: "JSON-LD Schema Builder", href: "/tools/schema-generator", desc: "Article, FAQ, Product markup" },
      { name: "AI Grammar & Rewriter", href: "/tools/ai-content-tools", desc: "Fix grammar, humanize & detect" },
    ],
  },
  {
    heading: "Server, Meta & Image",
    items: [
      { name: "Server Status & TTFB", href: "/tools/server-status-checker", desc: "Live HTTP headers & speed" },
      { name: "Mobile-Friendly Test", href: "/tools/mobile-friendly-test", desc: "Viewport & mobile UX audit" },
      { name: "Open Graph Checker", href: "/tools/open-graph-checker", desc: "Social & Twitter share cards" },
      { name: "Meta Length Checker", href: "/tools/meta-tag-length", desc: "SERP pixel & truncation test" },
      { name: "Image Compressor (20KB)", href: "/tools/image-compressor", desc: "Sharp WebP/AVIF optimizer" },
      { name: "Robots.txt Validator", href: "/tools/robots-txt-validator", desc: "Googlebot & AI bot directives" },
    ],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
  }, [pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  return (
    <header
      className={`w-full transition-all duration-300 border-b ${
        isScrolled
          ? "bg-white/95 dark:bg-[#070A10]/95 backdrop-blur-md shadow-md border-red-600/15 py-2"
          : "bg-white/90 dark:bg-[#070A10]/90 backdrop-blur-md border-red-600/10 py-3"
      }`}
    >
      <div className="container mx-auto px-4">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center group mr-4 xl:mr-6 shrink-0"
            aria-label="SEO Newsroom Home"
          >
            <NewsroomWordmark size="navbar" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-5 text-[13px] 2xl:text-sm font-medium whitespace-nowrap">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 transition-colors hover:text-accent flex items-center gap-1.5 ${
                    isActive ? "text-accent font-semibold" : "text-foreground/80"
                  } ${item.isTamil ? "font-tamil text-red-600 dark:text-red-400 font-semibold" : ""}`}
                >
                  <span>{item.label}</span>
                  {(item as any).badge && (
                    <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-red-600 text-white tracking-wide shadow-sm">
                      {(item as any).badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}

            {/* Tools Compact 3-Column Mega Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setToolsDropdownOpen(true)}
              onMouseLeave={() => setToolsDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setToolsDropdownOpen((v) => !v)}
                aria-expanded={toolsDropdownOpen}
                className={`flex items-center gap-1 py-1 transition-colors hover:text-accent ${
                  pathname.startsWith("/tools") ? "text-accent font-semibold" : "text-foreground/80"
                }`}
              >
                <span>Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    toolsDropdownOpen ? "rotate-180 text-accent" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {toolsDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full pt-2.5 w-[720px] max-w-[92vw] z-50"
                  >
                    <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-border bg-muted/40 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
                          <Wrench className="w-3.5 h-3.5 text-accent" />
                          <span>Free Real-Data SEO Utility Suite</span>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full">
                          {TOOLS_CATALOG.length} Free Tools
                        </span>
                      </div>

                      <div className="p-4 grid grid-cols-3 gap-4 max-h-[calc(100vh-11rem)] overflow-y-auto whitespace-normal">
                        {MEGA_MENU_GROUPS.map((group) => (
                          <div key={group.heading} className="space-y-1.5">
                            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              {group.heading}
                            </div>
                            <div className="space-y-0.5">
                              {group.items.map((tool) => (
                                <Link
                                  key={tool.href}
                                  href={tool.href}
                                  onClick={() => setToolsDropdownOpen(false)}
                                  className="block px-2.5 py-2 rounded-lg hover:bg-muted transition-colors group/tool"
                                >
                                  <div className="text-[13px] font-semibold text-foreground group-hover/tool:text-accent transition-colors flex items-center justify-between gap-1">
                                    <span className="truncate">{tool.name}</span>
                                    <ArrowRight className="w-3 h-3 shrink-0 text-muted-foreground opacity-0 group-hover/tool:opacity-100 group-hover/tool:translate-x-0.5 transition-all" />
                                  </div>
                                  <span className="block text-[11px] text-muted-foreground truncate">
                                    {tool.desc}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-border bg-muted/30 px-4 py-2.5 flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground">
                          Real-time data • Zero signup required
                        </span>
                        <Link
                          href="/tools"
                          onClick={() => setToolsDropdownOpen(false)}
                          className="text-xs font-bold text-accent hover:underline inline-flex items-center gap-1"
                        >
                          Open All {TOOLS_CATALOG.length} Free SEO Tools <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Update Tracker Quick Link */}
            <Link
              href="/updates"
              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-semibold transition-colors ${
                pathname === "/updates"
                  ? "bg-accent text-white"
                  : "bg-muted text-foreground hover:bg-accent hover:text-white"
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              <span>Update Tracker</span>
            </Link>
          </nav>

          {/* Right Mobile / Tablet Trigger */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              onClick={openSearch}
              className="p-2 rounded-lg hover:bg-muted text-foreground"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-muted text-foreground focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="xl:hidden border-t border-border bg-card overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 max-h-[75vh] overflow-y-auto space-y-3">
              <div className="grid grid-cols-1 gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`px-3 py-2.5 rounded-lg text-base font-medium flex items-center justify-between ${
                        isActive
                          ? "bg-accent/10 text-accent font-semibold"
                          : "text-foreground hover:bg-muted"
                      } ${item.isTamil ? "font-tamil text-red-600" : ""}`}
                    >
                      <span className="flex items-center gap-2">
                        {item.label}
                        {(item as any).badge && (
                          <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                            {(item as any).badge}
                          </span>
                        )}
                      </span>
                      {isActive && <span className="w-2 h-2 rounded-full bg-accent" />}
                    </Link>
                  );
                })}
                <Link
                  href="/updates"
                  className="px-3 py-2.5 rounded-lg text-base font-medium flex items-center justify-between text-accent bg-accent/5 hover:bg-accent/10"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Google Update Tracker
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/tools"
                  className="px-3 py-2.5 rounded-lg text-base font-medium flex items-center justify-between text-amber-600 bg-amber-500/10 hover:bg-amber-500/20"
                >
                  <span className="flex items-center gap-2">
                    <Wrench className="w-4 h-4" />
                    SEO Tools Suite ({TOOLS_CATALOG.length} Free Tools)
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/admin"
                  className="px-3 py-2.5 rounded-lg text-base font-medium flex items-center justify-between text-foreground hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-accent" />
                    Admin Dashboard
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
