import { z } from "zod";

export const SubscriberSchema = z.object({
  email: z.string().email("Please provide a valid email address").max(100),
  source: z.string().optional().default("homepage"),
});

export const ContactMessageSchema = z.object({
  type: z.enum(["CONTACT", "WRITE_FOR_US"]).default("CONTACT"),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address").max(100),
  subject: z.string().max(200).optional(),
  message: z.string().min(10, "Message must be at least 10 characters").max(3000),
  pitchTopic: z.string().max(200).optional(),
  sampleUrls: z.string().max(500).optional(),
});

export const CommentSchema = z.object({
  postId: z.string().min(1, "Post ID is required"),
  authorName: z.string().min(2, "Name must be at least 2 characters").max(80),
  authorEmail: z.string().email("Valid email required for notification").max(100),
  authorWebsite: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  content: z.string().min(5, "Comment must be at least 5 characters").max(2000),
  parentId: z.string().optional().nullable(),
});

export const PostSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  slug: z.string().min(3, "Slug must be at least 3 characters").max(200),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(500),
  content: z.string().min(20, "Content must be at least 20 characters"),
  type: z.enum(["NEWS", "BLOG"]).default("NEWS"),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).default("PUBLISHED"),
  featured: z.boolean().default(false),
  breaking: z.boolean().default(false),
  isTamil: z.boolean().default(false),
  featuredImage: z.string().optional().nullable(),
  featuredImageAlt: z.string().max(200).optional().nullable(),
  featuredImageSource: z.string().max(50).optional().nullable(),
  featuredImageAttribution: z.string().max(250).optional().nullable(),
  featuredPixabayId: z.string().max(50).optional().nullable(),
  categoryId: z.string().min(1, "Category is required"),
  tags: z.array(z.string()).default([]),
  metaTitle: z.string().max(100).optional().nullable(),
  metaDescription: z.string().max(250).optional().nullable(),
  canonicalUrl: z.string().max(300).optional().nullable(),
  ogImage: z.string().max(300).optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
});

export const CategorySchema = z.object({
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50),
  description: z.string().max(200).optional().nullable(),
  color: z.string().default("#C8102E"),
  order: z.number().default(0),
});

export const TagSchema = z.object({
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50),
});

export const UpdateEntrySchema = z.object({
  name: z.string().min(3).max(150),
  slug: z.string().min(3).max(150),
  releaseDate: z.string(),
  type: z.enum(["CORE", "HELPFUL_CONTENT", "SPAM", "REVIEWS", "AI_SEARCH"]).default("CORE"),
  status: z.enum(["ROLLING_OUT", "COMPLETED", "ANNOUNCED"]).default("COMPLETED"),
  target: z.string().min(5).max(300),
  impactSummary: z.string().min(10).max(1000),
  fullAnalysis: z.string().optional().nullable(),
  officialUrl: z.string().url("Must be valid URL").optional().nullable(),
});

export const AuditUrlSchema = z.object({
  url: z.string().url("Please provide a valid website URL (http:// or https://)"),
});
