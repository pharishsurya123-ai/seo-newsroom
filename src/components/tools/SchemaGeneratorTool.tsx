"use client";

import React, { useMemo, useState } from "react";
import { Code2, Copy, Check, Download, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

type SchemaType = "Article" | "FAQPage" | "Product" | "Organization" | "LocalBusiness";

interface FaqItem {
  question: string;
  answer: string;
}

export function SchemaGeneratorTool() {
  const { success } = useToast();
  const [schemaType, setSchemaType] = useState<SchemaType>("Article");
  const [copiedMode, setCopiedMode] = useState<"script" | "json" | null>(null);

  // Common & Article fields
  const [headline, setHeadline] = useState("How to Fix 404 vs 410 Crawl Budget Issues in 2026");
  const [url, setUrl] = useState("https://example.com/blog/fix-404-vs-410-crawl-budget");
  const [description, setDescription] = useState(
    "Step-by-step technical SEO playbook explaining when to return 404 vs 410 and clean up XML sitemaps."
  );
  const [imageUrl, setImageUrl] = useState("https://example.com/images/cover.jpg");
  const [authorName, setAuthorName] = useState("Arjun Krishnan");
  const [orgName, setOrgName] = useState("SEO Newsroom");
  const [orgLogo, setOrgLogo] = useState("https://seonewsroom.in/icon-512.png");
  const [datePublished, setDatePublished] = useState("2026-11-30");

  // Product fields
  const [productName, setProductName] = useState("Enterprise Crawl Analyzer Pro");
  const [brandName, setBrandName] = useState("SEO Newsroom");
  const [price, setPrice] = useState("49.00");
  const [currency, setCurrency] = useState("USD");
  const [ratingValue, setRatingValue] = useState("4.9");
  const [reviewCount, setReviewCount] = useState("128");

  // LocalBusiness fields
  const [streetAddress, setStreetAddress] = useState("120 Anna Salai");
  const [city, setCity] = useState("Chennai");
  const [country, setCountry] = useState("IN");
  const [phone, setPhone] = useState("+91-44-4000-0000");

  // FAQ items
  const [faqs, setFaqs] = useState<FaqItem[]>([
    {
      question: "Does Google treat 404 and 410 identically for crawling?",
      answer:
        "Google treats both as signals to drop a URL from the index, though 410 Gone slightly accelerates drop timing during urgent cleanups.",
    },
    {
      question: "Should deleted URLs stay in XML Sitemaps?",
      answer: "No. Remove 404 and 410 URLs from XML sitemaps immediately to preserve crawl budget.",
    },
  ]);

  const jsonObject = useMemo(() => {
    if (schemaType === "Article") {
      return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline,
        description,
        image: [imageUrl],
        datePublished,
        dateModified: datePublished,
        author: { "@type": "Person", name: authorName },
        publisher: {
          "@type": "Organization",
          name: orgName,
          logo: { "@type": "ImageObject", url: orgLogo },
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      };
    }

    if (schemaType === "FAQPage") {
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs
          .filter((f) => f.question.trim() && f.answer.trim())
          .map((f) => ({
            "@type": "Question",
            name: f.question.trim(),
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer.trim(),
            },
          })),
      };
    }

    if (schemaType === "Product") {
      return {
        "@context": "https://schema.org",
        "@type": "Product",
        name: productName,
        image: [imageUrl],
        description,
        brand: { "@type": "Brand", name: brandName },
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: currency,
          price,
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue,
          reviewCount,
        },
      };
    }

    if (schemaType === "LocalBusiness") {
      return {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: orgName,
        image: imageUrl,
        url,
        telephone: phone,
        address: {
          "@type": "PostalAddress",
          streetAddress,
          addressLocality: city,
          addressCountry: country,
        },
      };
    }

    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: orgName,
      url,
      logo: orgLogo,
    };
  }, [
    schemaType,
    headline,
    description,
    imageUrl,
    datePublished,
    authorName,
    orgName,
    orgLogo,
    url,
    faqs,
    productName,
    brandName,
    currency,
    price,
    ratingValue,
    reviewCount,
    phone,
    streetAddress,
    city,
    country,
  ]);

  const rawJson = useMemo(() => JSON.stringify(jsonObject, null, 2), [jsonObject]);
  const scriptBlock = `<script type="application/ld+json">\n${rawJson}\n</script>`;

  const handleCopy = async (mode: "script" | "json") => {
    try {
      await navigator.clipboard.writeText(mode === "script" ? scriptBlock : rawJson);
      setCopiedMode(mode);
      success(mode === "script" ? "JSON-LD <script> copied!" : "Raw JSON copied!");
      setTimeout(() => setCopiedMode(null), 2000);
    } catch {}
  };

  const handleDownloadJson = () => {
    const blob = new Blob([rawJson], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${schemaType.toLowerCase()}-schema.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    success("Downloaded schema JSON file!");
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-black text-2xl text-foreground">
              JSON-LD Structured Data Schema Generator
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Create Google Rich Results &amp; AEO-ready Schema.org JSON-LD markup without syntax errors.
            </p>
          </div>
          <a
            href="https://search.google.com/test/rich-results"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline shrink-0"
          >
            <span>Open Google Rich Results Test</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Schema Type Switcher */}
        <div className="flex flex-wrap gap-2">
          {(["Article", "FAQPage", "Product", "Organization", "LocalBusiness"] as SchemaType[]).map((t) => (
            <button
              key={t}
              onClick={() => setSchemaType(t)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors border ${
                schemaType === t
                  ? "bg-red-600 text-white border-red-600 shadow-sm"
                  : "bg-background text-foreground border-border hover:bg-muted"
              }`}
            >
              {t} Schema
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form Inputs */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Canonical Page URL</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Organization / Site Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
            </div>

            {schemaType === "Article" && (
              <>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Article Headline / H1</label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">Author Name</label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">Publish Date</label>
                    <input
                      type="date"
                      value={datePublished}
                      onChange={(e) => setDatePublished(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {schemaType === "Product" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Product Name</label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Brand</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Price &amp; Currency</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                    <input
                      type="text"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-20 px-3 py-2 rounded-lg border border-border bg-background text-sm uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Rating / Reviews</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ratingValue}
                      onChange={(e) => setRatingValue(e.target.value)}
                      placeholder="4.9"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                    <input
                      type="text"
                      value={reviewCount}
                      onChange={(e) => setReviewCount(e.target.value)}
                      placeholder="128"
                      className="w-24 px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {schemaType === "LocalBusiness" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Street Address</label>
                  <input
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Country Code</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">Telephone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
              </div>
            )}

            {schemaType === "FAQPage" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">Questions &amp; Answers</label>
                  <button
                    type="button"
                    onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
                    className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ
                  </button>
                </div>
                {faqs.map((faq, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-border bg-background space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={faq.question}
                        placeholder="Question..."
                        onChange={(e) => {
                          const next = [...faqs];
                          next[idx].question = e.target.value;
                          setFaqs(next);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-border bg-card text-sm"
                      />
                      {faqs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg"
                          aria-label="Remove FAQ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      placeholder="Concise direct answer..."
                      onChange={(e) => {
                        const next = [...faqs];
                        next[idx].answer = e.target.value;
                        setFaqs(next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-sm"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {schemaType !== "Organization" && (
                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">Featured Image URL</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">Publisher Logo URL</label>
                    <input
                      type="url"
                      value={orgLogo}
                      onChange={(e) => setOrgLogo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Live JSON-LD Output */}
          <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <Code2 className="w-4 h-4 text-red-400" />
                <span>JSON-LD Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy("script")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  {copiedMode === "script" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy &lt;script&gt;</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("json")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                >
                  {copiedMode === "json" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed flex-1 max-h-[430px]">
              {scriptBlock}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
