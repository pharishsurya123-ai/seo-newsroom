"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import TableExtension from "@tiptap/extension-table";
import TableRowExtension from "@tiptap/extension-table-row";
import TableHeaderExtension from "@tiptap/extension-table-header";
import TableCellExtension from "@tiptap/extension-table-cell";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  Eye,
  Clock,
  Sparkles,
  Zap,
  Upload,
  Calendar,
  Globe,
  Loader2,
  Layers,
  Table as TableIcon,
  Minus,
  Undo2,
  Redo2,
  AlignLeft,
  Wand2,
} from "lucide-react";
import { slugify, estimateReadTime } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";
import {
  PixabayImagePickerModal,
  SelectedPixabayAsset,
} from "@/components/admin/PixabayImagePickerModal";

interface CategoryOption {
  id: string;
  name: string;
}

interface TagOption {
  id: string;
  name: string;
}

interface PostEditorProps {
  post?: any; // If editing existing
  categories: CategoryOption[];
  allTags: TagOption[];
}

export function PostEditor({ post, categories, allTags }: PostEditorProps) {
  const router = useRouter();
  const { success, error, info } = useToast();

  const isEditing = Boolean(post?.id);

  // Form states
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [autoSlug, setAutoSlug] = useState(!post?.slug);
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [type, setType] = useState<"NEWS" | "BLOG">(post?.type || "NEWS");
  const [status, setStatus] = useState<"DRAFT" | "SCHEDULED" | "PUBLISHED">(
    post?.status || "PUBLISHED"
  );
  const [categoryId, setCategoryId] = useState(post?.categoryId || categories[0]?.id || "");
  const [featured, setFeatured] = useState(Boolean(post?.featured));
  const [breaking, setBreaking] = useState(Boolean(post?.breaking));
  const [isTamil, setIsTamil] = useState(Boolean(post?.isTamil));
  const [featuredImage, setFeaturedImage] = useState(post?.featuredImage || "");
  const [featuredImageAlt, setFeaturedImageAlt] = useState(post?.featuredImageAlt || "");
  const [featuredImageAttribution, setFeaturedImageAttribution] = useState(
    post?.featuredImageAttribution || ""
  );
  const [featuredPixabayId, setFeaturedPixabayId] = useState(
    post?.featuredPixabayId || ""
  );
  const [pixabayTarget, setPixabayTarget] = useState<"featured" | "inline" | null>(null);
  const [scheduledAt, setScheduledAt] = useState(
    post?.scheduledAt ? new Date(post.scheduledAt).toISOString().slice(0, 16) : ""
  );

  // Tags
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    post?.tags?.map((pt: any) => pt.tagId || pt.tag?.id) || []
  );
  const [newTagInput, setNewTagInput] = useState("");

  // SEO fields
  const [metaTitle, setMetaTitle] = useState(post?.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(post?.metaDescription || "");
  const [canonicalUrl, setCanonicalUrl] = useState(post?.canonicalUrl || "");
  const [ogImage, setOgImage] = useState(post?.ogImage || "");

  // UI state
  const [activeTab, setActiveTab] = useState<"edit" | "preview" | "seo">("edit");
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const [htmlSource, setHtmlSource] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lastAutosave, setLastAutosave] = useState<Date | null>(null);

  // Format dense plain-text or single-line HTML into clean multi-block structure
  const normalizeEditorHtml = useCallback((raw: string): string => {
    const trimmed = (raw || "").trim();
    if (!trimmed) {
      return `<h2>Section Headline</h2><p>Provide your investigative analysis here...</p>`;
    }

    // If raw text has no HTML block tags at all, convert line breaks / long blocks into proper <p> paragraphs
    if (!/<(p|h1|h2|h3|h4|ul|ol|table|blockquote|pre)\b/i.test(trimmed)) {
      const blocks = trimmed
        .split(/\r?\n\s*\r?\n|\r?\n/)
        .map((b) => b.trim())
        .filter(Boolean);
      if (blocks.length > 1) {
        return blocks.map((b) => `<p>${b}</p>`).join("\n");
      }
      // Single giant paragraph -> split cleanly every ~3 sentences so it stays readable
      const sentences = trimmed.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [trimmed];
      if (sentences.length >= 4) {
        const chunks: string[] = [];
        for (let i = 0; i < sentences.length; i += 3) {
          chunks.push(`<p>${sentences.slice(i, i + 3).join("").trim()}</p>`);
        }
        return chunks.join("\n");
      }
      return `<p>${trimmed}</p>`;
    }

    return trimmed;
  }, []);

  // Pretty-print HTML tags with clean newlines when switching to HTML Source view
  const formatHtmlReadable = useCallback((html: string): string => {
    return (html || "")
      .replace(/></g, ">\n<")
      .replace(/<(h[1-6]|p|ul|ol|li|blockquote|table|thead|tbody|tr|pre|hr)\b/gi, "\n<$1")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }, []);

  // Auto-generate slug from title
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (autoSlug) {
      setSlug(slugify(val));
    }
  };

  // Tiptap Editor Instance
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-accent underline font-medium",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full my-4 border",
        },
      }),
      TableExtension.configure({
        resizable: false,
      }),
      TableRowExtension,
      TableHeaderExtension,
      TableCellExtension,
    ],
    content: normalizeEditorHtml(post?.content || ""),
    editorProps: {
      attributes: {
        class:
          "article-prose max-w-none focus:outline-none min-h-[440px] p-5 sm:p-6 text-foreground",
      },
    },
  });

  // Calculate live stats
  const wordCount = editor
    ? editor.getText().split(/\s+/).filter(Boolean).length
    : 0;
  const readTime = Math.ceil(wordCount / 200) || 1;

  // Add tag on the fly
  const handleAddTag = async () => {
    if (!newTagInput.trim()) return;
    try {
      const res = await fetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTagInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.tag) {
        setSelectedTagIds((prev) => [...prev, data.tag.id]);
        setNewTagInput("");
        success(`Tag #${data.tag.name} created!`);
      }
    } catch {
      // ignore
    }
  };

  // Image Upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("altText", title || file.name);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setFeaturedImage(data.url);
      success("Featured image uploaded successfully!");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // Toggle between Rich Visual Editor & Indented HTML Source
  const handleSwitchEditorMode = (target: "visual" | "html") => {
    if (target === editorMode) return;
    if (target === "html") {
      setHtmlSource(formatHtmlReadable(editor?.getHTML() || ""));
      setEditorMode("html");
    } else {
      if (editor) {
        editor.commands.setContent(normalizeEditorHtml(htmlSource), false);
      }
      setEditorMode("visual");
    }
  };

  // Auto-split dense single-paragraph text into structured readable paragraphs
  const handleAutoStructureContent = () => {
    if (!editor) return;
    const currentHtml = editorMode === "html" ? htmlSource : editor.getHTML();
    const textOnly = editor.getText().trim();
    if (!textOnly) return;

    // If article already has multiple blocks, just normalize spacing; if dense single <p>, split smartly
    const blockCount = (currentHtml.match(/<(p|h1|h2|h3|ul|ol|table|blockquote)\b/gi) || []).length;
    let formatted = currentHtml;
    if (blockCount <= 2) {
      const cleanParagraphs = textOnly
        .split(/\r?\n\s*\r?\n|\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (cleanParagraphs.length > 1) {
        formatted = cleanParagraphs.map((p) => `<p>${p}</p>`).join("\n");
      } else {
        const sentences = textOnly.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [textOnly];
        const chunks: string[] = [];
        for (let i = 0; i < sentences.length; i += 3) {
          chunks.push(`<p>${sentences.slice(i, i + 3).join("").trim()}</p>`);
        }
        formatted = chunks.join("\n");
      }
    } else {
      formatted = normalizeEditorHtml(currentHtml);
    }

    editor.commands.setContent(formatted, true);
    if (editorMode === "html") {
      setHtmlSource(formatHtmlReadable(formatted));
    }
    success("Content structured into clean paragraphs!");
  };

  // Save Post (Create or Update)
  const handleSave = async (saveStatus?: "DRAFT" | "PUBLISHED" | "SCHEDULED") => {
    if (!title.trim() || !slug.trim()) {
      error("Title and URL Slug are required");
      return;
    }

    const postContent = editorMode === "html" ? htmlSource : editor?.getHTML() || "";
    const finalStatus = saveStatus || status;

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim() || title.trim(),
        content: postContent,
        type,
        status: finalStatus,
        featured,
        breaking,
        isTamil,
        featuredImage: featuredImage || null,
        featuredImageAlt: featuredImageAlt.trim() || null,
        featuredImageSource: featuredPixabayId ? "pixabay" : featuredImage ? "manual" : null,
        featuredImageAttribution: featuredImageAttribution.trim() || null,
        featuredPixabayId: featuredPixabayId.trim() || null,
        categoryId,
        tags: selectedTagIds,
        metaTitle: metaTitle.trim() || title.trim(),
        metaDescription: metaDescription.trim() || excerpt.trim(),
        canonicalUrl: canonicalUrl.trim() || null,
        ogImage: ogImage.trim() || featuredImage || null,
        scheduledAt: scheduledAt || null,
      };

      if (isEditing) {
        const res = await fetch("/api/admin/posts", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: post.id, postData: payload }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update post");
        setLastAutosave(new Date());
        success("Dispatch updated successfully!");
      } else {
        const res = await fetch("/api/admin/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create post");

        success("Article published successfully!");
        router.push("/admin/posts");
        router.refresh();
      }
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  // Tiptap image prompt
  const insertImagePrompt = () => {
    const url = prompt("Enter public image URL:");
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  // Tiptap link prompt
  const insertLinkPrompt = () => {
    const previousUrl = editor?.getAttributes("link").href;
    const url = prompt("Enter hyperlink URL:", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor?.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Save Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-foreground">
            {isEditing ? `Editing: ${post.title.substring(0, 35)}...` : "Compose Editorial Dispatch"}
          </h1>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            <span>{wordCount} words</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {readTime}m read
            </span>
            {lastAutosave && (
              <>
                <span>•</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Saved at {lastAutosave.toLocaleTimeString()}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab selector */}
          <div className="inline-flex rounded-xl border border-border p-1 bg-muted/40 text-xs">
            <button
              onClick={() => setActiveTab("edit")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                activeTab === "edit" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Compose
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                activeTab === "preview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Live Preview
            </button>
            <button
              onClick={() => setActiveTab("seo")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                activeTab === "seo" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              SEO Meta & SERP
            </button>
          </div>

          <button
            onClick={() => handleSave("DRAFT")}
            disabled={saving}
            className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted font-semibold text-xs transition-colors"
          >
            Save Draft
          </button>

          <button
            onClick={() => handleSave("PUBLISHED")}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-1.5 disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Publish Dispatch</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Title, Excerpt, Editor or Preview */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === "edit" && (
            <div className="space-y-4 bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter headline..."
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground font-serif font-bold text-xl sm:text-2xl focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-bold uppercase tracking-wider text-muted-foreground">
                    URL Slug *
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={autoSlug}
                      onChange={(e) => setAutoSlug(e.target.checked)}
                      className="rounded text-accent focus:ring-accent"
                    />
                    <span>Auto generate</span>
                  </label>
                </div>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 rounded-l-xl border border-r-0 border-border bg-muted text-xs text-muted-foreground font-mono">
                    /{type.toLowerCase()}/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-r-xl border border-border bg-background text-foreground text-xs font-mono focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Summary / Excerpt (Lead Paragraph)
                </label>
                <textarea
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise 2-sentence teaser for cards and meta descriptions..."
                  className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                />
              </div>

              {/* Tiptap Toolbar & Rich Editor */}
              <div className="border border-border rounded-xl overflow-hidden bg-background">
                {/* Toolbar */}
                <div className="p-2.5 border-b border-border bg-muted/30 flex items-center justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().undo().run()}
                      disabled={editorMode === "html" || !editor?.can().undo()}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Undo"
                    >
                      <Undo2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().redo().run()}
                      disabled={editorMode === "html" || !editor?.can().redo()}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Redo"
                    >
                      <Redo2 className="w-4 h-4" />
                    </button>

                    <span className="w-px h-4 bg-border mx-1" />

                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().setParagraph().run()}
                      disabled={editorMode === "html"}
                      className={`px-2 py-1 rounded hover:bg-muted font-semibold disabled:opacity-40 ${
                        editor?.isActive("paragraph") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Normal Paragraph"
                    >
                      <span className="inline-flex items-center gap-1">
                        <AlignLeft className="w-3.5 h-3.5" />P
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                      disabled={editorMode === "html"}
                      className={`px-2 py-1 rounded hover:bg-muted font-bold disabled:opacity-40 ${
                        editor?.isActive("heading", { level: 2 }) ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Section Heading (H2)"
                    >
                      H2
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                      disabled={editorMode === "html"}
                      className={`px-2 py-1 rounded hover:bg-muted font-bold disabled:opacity-40 ${
                        editor?.isActive("heading", { level: 3 }) ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Sub-Heading (H3)"
                    >
                      H3
                    </button>

                    <span className="w-px h-4 bg-border mx-1" />

                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleBold().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("bold") ? "bg-muted text-accent font-bold" : "text-muted-foreground"
                      }`}
                      title="Bold"
                    >
                      <Bold className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleItalic().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("italic") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Italic"
                    >
                      <Italic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleStrike().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("strike") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Strike"
                    >
                      <Strikethrough className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleCode().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("code") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Inline Code"
                    >
                      <Code className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("codeBlock") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Code Block"
                    >
                      <Code2 className="w-4 h-4" />
                    </button>

                    <span className="w-px h-4 bg-border mx-1" />

                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleBulletList().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("bulletList") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Bullet List"
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("orderedList") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Numbered List"
                    >
                      <ListOrdered className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                      disabled={editorMode === "html"}
                      className={`p-1.5 rounded hover:bg-muted disabled:opacity-40 ${
                        editor?.isActive("blockquote") ? "bg-muted text-accent" : "text-muted-foreground"
                      }`}
                      title="Blockquote"
                    >
                      <Quote className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => editor?.chain().focus().setHorizontalRule().run()}
                      disabled={editorMode === "html"}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Horizontal Divider"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        editor
                          ?.chain()
                          .focus()
                          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                          .run()
                      }
                      disabled={editorMode === "html"}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Insert Table"
                    >
                      <TableIcon className="w-4 h-4" />
                    </button>

                    <span className="w-px h-4 bg-border mx-1" />

                    <button
                      type="button"
                      onClick={insertLinkPrompt}
                      disabled={editorMode === "html"}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Insert Link"
                    >
                      <Link2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={insertImagePrompt}
                      disabled={editorMode === "html"}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-40"
                      title="Insert Image URL"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPixabayTarget("inline")}
                      disabled={editorMode === "html"}
                      className="px-2 py-1 rounded hover:bg-accent/10 text-accent font-semibold disabled:opacity-40 inline-flex items-center gap-1"
                      title="Search & Insert Pixabay WebP Image"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Pixabay</span>
                    </button>
                  </div>

                  {/* Right controls: Auto-Structure + Visual / HTML toggle */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleAutoStructureContent}
                      className="px-2.5 py-1 rounded-lg border border-border bg-card hover:border-accent text-foreground font-semibold inline-flex items-center gap-1 transition-colors"
                      title="Split dense text into clean structured paragraphs"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-accent" />
                      <span>Auto-Structure</span>
                    </button>

                    <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
                      <button
                        type="button"
                        onClick={() => handleSwitchEditorMode("visual")}
                        className={`px-2 py-1 rounded-md font-bold transition-colors ${
                          editorMode === "visual"
                            ? "bg-accent text-white"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Visual
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchEditorMode("html")}
                        className={`px-2 py-1 rounded-md font-mono font-bold transition-colors ${
                          editorMode === "html"
                            ? "bg-accent text-white"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        &lt;/&gt; HTML
                      </button>
                    </div>
                  </div>
                </div>

                {/* Editor Content Area (Visual Structured vs Clean Indented HTML) */}
                {editorMode === "visual" ? (
                  <EditorContent editor={editor} />
                ) : (
                  <textarea
                    value={htmlSource}
                    onChange={(e) => setHtmlSource(e.target.value)}
                    spellCheck={false}
                    rows={22}
                    placeholder="<h2>Section Heading</h2>&#10;<p>Structured paragraph content...</p>"
                    className="w-full min-h-[440px] p-5 bg-background text-foreground font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
                  />
                )}
              </div>
            </div>
          )}

          {/* Live Preview Tab */}
          {activeTab === "preview" && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="space-y-3">
                <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider bg-accent text-white rounded">
                  {type} Preview
                </span>
                <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground leading-snug">
                  {title || "Untitled Article"}
                </h1>
                <p className="text-base text-muted-foreground">{excerpt}</p>
              </div>

              {featuredImage && (
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-muted">
                  <Image src={featuredImage} alt={title} fill className="object-cover" />
                </div>
              )}

              <div
                className="article-prose pt-4 border-t border-border"
                dangerouslySetInnerHTML={{
                  __html: editorMode === "html" ? htmlSource : editor?.getHTML() || "",
                }}
              />
            </div>
          )}

          {/* SEO Meta & SERP Tab */}
          {activeTab === "seo" && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h3 className="font-serif font-bold text-xl text-foreground">
                  Search Engine Optimization Panel
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Customize title tag and meta description for Google indexing.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <label>Meta Title</label>
                    <span className={metaTitle.length > 60 ? "text-amber-500 font-bold" : "text-muted-foreground"}>
                      {metaTitle.length || title.length} / 60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={title}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <label>Meta Description</label>
                    <span className={metaDescription.length > 160 ? "text-amber-500 font-bold" : "text-muted-foreground"}>
                      {metaDescription.length || excerpt.length} / 160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={excerpt}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Canonical URL Override
                  </label>
                  <input
                    type="url"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={`https://seonewsroom.in/${type.toLowerCase()}/${slug}`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm font-mono text-xs focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Live SERP Mockup */}
              <div className="pt-4 border-t border-border space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Google Search Snippet Preview
                </span>
                <div className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-zinc-100 p-5 rounded-xl border border-border max-w-xl font-sans text-xs">
                  <div className="text-slate-600 dark:text-slate-400 mb-0.5">
                    https://seonewsroom.in/{type.toLowerCase()}/{slug}
                  </div>
                  <h4 className="text-base text-[#1a0dab] dark:text-[#8ab4f8] hover:underline font-normal cursor-pointer line-clamp-1">
                    {metaTitle || title || "Article Headline"}
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 line-clamp-2 mt-0.5">
                    {metaDescription || excerpt || "Article snippet will be extracted by Google..."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Meta Settings Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Publishing Settings */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border">
              Publication Settings
            </h3>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Format
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
              >
                <option value="NEWS">News Dispatch</option>
                <option value="BLOG">Blog & Opinion Essay</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Editorial Desk (Category)
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Checkbox Toggles */}
            <div className="space-y-2 pt-2 border-t border-border">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={breaking}
                  onChange={(e) => setBreaking(e.target.checked)}
                  className="rounded text-accent focus:ring-accent"
                />
                <span className="text-foreground">Mark as Breaking News (Ticker)</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded text-accent focus:ring-accent"
                />
                <span className="text-foreground">Feature on Homepage Hero</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTamil}
                  onChange={(e) => setIsTamil(e.target.checked)}
                  className="rounded text-accent focus:ring-accent"
                />
                <span className="text-foreground">Tamil Section Article (தமிழ்)</span>
              </label>
            </div>
          </div>

          {/* Featured Image Box */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="font-serif font-bold text-base text-foreground">
                Featured Image
              </h3>
              <button
                type="button"
                onClick={() => setPixabayTarget("featured")}
                className="px-2.5 py-1 rounded-lg bg-accent/10 hover:bg-accent text-accent hover:text-white text-[11px] font-semibold transition-colors inline-flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Pixabay</span>
              </button>
            </div>

            {featuredImage ? (
              <div className="space-y-2">
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-muted border">
                  <Image src={featuredImage} alt={featuredImageAlt || title || "Featured"} fill className="object-cover" />
                </div>
                {featuredImageAttribution && (
                  <div className="text-[11px] text-muted-foreground flex items-center justify-between gap-2">
                    <span className="truncate">{featuredImageAttribution}</span>
                    {featuredPixabayId && (
                      <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded shrink-0">
                        #{featuredPixabayId}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setPixabayTarget("featured")}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Replace via Pixabay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeaturedImage("");
                      setFeaturedImageAlt("");
                      setFeaturedImageAttribution("");
                      setFeaturedPixabayId("");
                    }}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Remove Image
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-xl p-4 text-center space-y-2">
                <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
                <div className="text-xs text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => setPixabayTarget("featured")}
                    className="font-semibold text-accent hover:underline"
                  >
                    Search Pixabay
                  </button>{" "}
                  or{" "}
                  <label className="font-semibold text-foreground hover:underline cursor-pointer">
                    upload file
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {uploading && <Loader2 className="w-4 h-4 animate-spin mx-auto text-accent" />}
              </div>
            )}

            <div className="space-y-2">
              <input
                type="url"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/api/media/... or https://..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono"
              />
              <input
                type="text"
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="Descriptive SEO ALT text..."
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs"
              />
            </div>
          </div>

          <PixabayImagePickerModal
            open={pixabayTarget !== null}
            initialQuery={title || "search engine analytics laptop"}
            role={pixabayTarget || "featured"}
            postId={post?.id}
            onClose={() => setPixabayTarget(null)}
            onSelect={(asset: SelectedPixabayAsset) => {
              if (pixabayTarget === "inline" && editor) {
                editor
                  .chain()
                  .focus()
                  .setImage({ src: asset.url, alt: asset.altText })
                  .run();
                success("Pixabay WebP image inserted into article!");
              } else {
                setFeaturedImage(asset.url);
                setFeaturedImageAlt(asset.altText);
                setFeaturedImageAttribution(asset.attribution);
                setFeaturedPixabayId(asset.pixabayId);
                success("Featured image replaced with Pixabay WebP!");
              }
            }}
          />

          {/* Tags Selector Box */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border">
              Topic Tags
            </h3>

            <div className="flex items-center gap-1.5 flex-wrap max-h-40 overflow-y-auto p-1">
              {allTags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedTagIds(selectedTagIds.filter((id) => id !== tag.id));
                      } else {
                        setSelectedTagIds([...selectedTagIds, tag.id]);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-accent text-white"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    #{tag.name}
                  </button>
                );
              })}
            </div>

            {/* Quick Tag Creation */}
            <div className="pt-2 border-t border-border flex items-center gap-2">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="New tag..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-background text-xs"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-lg bg-muted hover:bg-accent hover:text-white font-semibold text-xs transition-colors"
              >
                + Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
