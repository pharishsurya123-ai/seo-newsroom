"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Home, ArrowRight, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full text-center space-y-6 bg-card border border-border p-8 sm:p-10 rounded-2xl shadow-xl"
      >
        <div className="w-16 h-16 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
          <FileQuestion className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
            HTTP 404 — Crawl Error
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Page Not Indexed
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The dispatch or tool you requested cannot be located in our URL index. It may have been canonicalized or relocated during an algorithm update.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-accent text-white font-semibold text-xs hover:bg-accent-hover transition-colors shadow flex items-center justify-center gap-1.5"
          >
            <Home className="w-4 h-4" />
            <span>Return to Headlines</span>
          </Link>
          <Link
            href="/search"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted transition-colors flex items-center justify-center gap-1.5"
          >
            <Search className="w-4 h-4" />
            <span>Search Index</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
