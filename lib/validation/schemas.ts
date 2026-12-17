import { z } from "zod";

export const contactInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (2–80 characters).")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email must be 120 characters or fewer."),
  subject: z
    .string()
    .trim()
    .min(3, "Please provide a clear subject (3–140 characters).")
    .max(140, "Subject must be 140 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be between 10 and 2000 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
  companyWebsite: z.string().optional(),
});

export const loginInputSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const profileInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  headline: z.string().trim().min(4).max(180),
  shortBio: z.string().trim().min(10).max(500),
  longBio: z.string().trim().max(4000).optional().nullable(),
  location: z.string().trim().min(2).max(120),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  availabilityStatus: z.string().trim().max(80).optional().nullable(),
  email: z.string().trim().email().optional().or(z.literal("")).nullable(),
  githubUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  linkedinUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  xUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  websiteUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  resumeUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  isPublic: z.boolean(),
});

export const educationInputSchema = z.object({
  id: z.string().optional(),
  institution: z.string().trim().min(2).max(160),
  degree: z.string().trim().min(2).max(120),
  department: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  gradeText: z.string().trim().max(80).optional().nullable(),
  isCurrent: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const experienceInputSchema = z.object({
  id: z.string().optional(),
  company: z.string().trim().min(2).max(140),
  role: z.string().trim().min(2).max(140),
  employmentType: z.string().trim().max(60).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  summary: z.string().trim().min(10).max(2000),
  highlights: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
  isCurrent: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const achievementInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(160),
  issuer: z.string().trim().max(120).optional().nullable(),
  category: z.string().trim().max(60).optional().nullable(),
  description: z.string().trim().max(1500).optional().nullable(),
  proofUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  isPublished: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const archNodeInputSchema = z.object({
  nodeKey: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(80),
  layer: z.enum(["CLIENT", "API", "SERVICE", "DATABASE", "EXTERNAL"]),
  summary: z.string().trim().min(2).max(500),
  techStack: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  posX: z.number().min(-2000).max(4000).default(0),
  posY: z.number().min(-2000).max(4000).default(0),
});

export const archEdgeInputSchema = z.object({
  sourceKey: z.string().trim().min(1).max(40),
  targetKey: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(80),
  animated: z.boolean().default(false),
});

export const projectInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  title: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(4).max(200),
  summary: z.string().trim().min(10).max(1000),
  problemStatement: z.string().trim().min(10).max(3000),
  motivation: z.string().trim().min(10).max(3000),
  frontendNotes: z.string().trim().max(3000).optional().nullable(),
  backendNotes: z.string().trim().max(3000).optional().nullable(),
  databaseNotes: z.string().trim().max(3000).optional().nullable(),
  apiNotes: z.string().trim().max(3000).optional().nullable(),
  challenges: z.string().trim().max(3000).optional().nullable(),
  decisions: z.string().trim().max(3000).optional().nullable(),
  solutions: z.string().trim().max(3000).optional().nullable(),
  futureImprovements: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  status: z.enum(["IDEA", "IN_PROGRESS", "DEPLOYED", "ARCHIVED"]),
  statusLabel: z.string().trim().min(2).max(60),
  verificationState: z.enum(["VERIFIED_PUBLISHED", "VERIFIED_UNPUBLISHED", "DEMO"]),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  demoUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  repoUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
  repoName: z.string().trim().max(120).optional().nullable(),
  timelineLabel: z.string().trim().max(80).optional().nullable(),
  technologyNames: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  architectureNodes: z.array(archNodeInputSchema).max(24).optional(),
  architectureEdges: z.array(archEdgeInputSchema).max(40).optional(),
});

export const journalInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  title: z.string().trim().min(4).max(180),
  excerpt: z.string().trim().min(10).max(500),
  contentMdx: z.string().trim().min(20).max(30000),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  categoryName: z.string().trim().min(2).max(60).optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
});

export const technologyInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(60),
  category: z.enum(["LANGUAGE", "FRAMEWORK", "DATABASE", "TOOL", "CLOUD", "CONCEPT"]),
  isFeaturedOnProfile: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const messageStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["UNREAD", "READ", "REPLIED", "ARCHIVED"]),
});

export const siteSettingsInputSchema = z.object({
  showIntelligence: z.boolean(),
  showPlayground: z.boolean(),
  showJournal: z.boolean(),
  showAssistant: z.boolean(),
  githubUsername: z.string().trim().max(60).default("Dhruvsonagara18"),
  githubEnabled: z.boolean().default(false),
  seoTitle: z.string().trim().min(3).max(120).default("DHruv OS — Personal Engineering Operating System"),
  seoDescription: z.string().trim().min(10).max(300).default("Interactive personal engineering operating system by Dhruv Sonagara."),
});

export type ContactInput = z.infer<typeof contactInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
