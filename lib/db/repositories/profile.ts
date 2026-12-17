import { getPrisma } from "@/lib/db/prisma";
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export interface PublicProfileData {
  fullName: string;
  headline: string;
  shortBio: string | null;
  longBio: string | null;
  location: string;
  availabilityStatus: string | null;
  githubUrl: string;
  linkedinUrl: string | null;
  resumeUrl: string | null;
  education: {
    id: string;
    institution: string;
    degree: string;
    department: string | null;
    location: string | null;
    gradeText: string | null;
    isCurrent: boolean;
  }[];
  experiences: {
    id: string;
    company: string;
    role: string;
    employmentType: string | null;
    location: string | null;
    summary: string;
    isCurrent: boolean;
  }[];
  achievements: {
    id: string;
    title: string;
    issuer: string | null;
    category: string | null;
    description: string | null;
    proofUrl: string | null;
  }[];
  technologies: { id: string; name: string; category: string }[];
  dataSource: "database" | "verified-baseline";
}

const VERIFIED_BASELINE_PROFILE: PublicProfileData = {
  fullName: OWNER_IDENTITY.ownerName,
  headline: `${OWNER_IDENTITY.program} • ${OWNER_IDENTITY.institution}`,
  shortBio: null,
  longBio: null,
  location: OWNER_IDENTITY.institution,
  availabilityStatus: null,
  githubUrl: OWNER_IDENTITY.githubUrl,
  linkedinUrl: null,
  resumeUrl: null,
  education: [
    {
      id: "svnit-baseline",
      institution:
        "Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat",
      degree: "Bachelor of Technology (B.Tech)",
      department: "Computer Science and Engineering",
      location: "Surat, Gujarat, India",
      gradeText: null,
      isCurrent: true,
    },
  ],
  experiences: [],
  achievements: [],
  technologies: [],
  dataSource: "verified-baseline",
};

export async function getPublicProfileData(): Promise<PublicProfileData> {
  const prisma = getPrisma();
  if (!prisma) {
    return VERIFIED_BASELINE_PROFILE;
  }

  try {
    const [profile, education, experiences, achievements, technologies] =
      await Promise.all([
        prisma.profile.findUnique({ where: { id: "primary" } }),
        prisma.education.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.experience.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.achievement.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.technology.findMany({
          where: { isPublished: true, isFeaturedOnProfile: true },
          orderBy: { sortOrder: "asc" },
        }),
      ]);

    if (!profile || !profile.isPublic) {
      return VERIFIED_BASELINE_PROFILE;
    }

    return {
      fullName: profile.fullName,
      headline: profile.headline,
      shortBio: profile.shortBio,
      longBio: profile.longBio,
      location: profile.location,
      availabilityStatus: profile.availabilityStatus,
      githubUrl: profile.githubUrl ?? OWNER_IDENTITY.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      resumeUrl: profile.resumeUrl,
      education:
        education.length > 0
          ? education.map((e) => ({
              id: e.id,
              institution: e.institution,
              degree: e.degree,
              department: e.department,
              location: e.location,
              gradeText: e.gradeText,
              isCurrent: e.isCurrent,
            }))
          : VERIFIED_BASELINE_PROFILE.education,
      experiences: experiences.map((exp) => ({
        id: exp.id,
        company: exp.company,
        role: exp.role,
        employmentType: exp.employmentType,
        location: exp.location,
        summary: exp.summary,
        isCurrent: exp.isCurrent,
      })),
      achievements: achievements.map((ach) => ({
        id: ach.id,
        title: ach.title,
        issuer: ach.issuer,
        category: ach.category,
        description: ach.description,
        proofUrl: ach.proofUrl,
      })),
      technologies: technologies.map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
      })),
      dataSource: "database",
    };
  } catch {
    return VERIFIED_BASELINE_PROFILE;
  }
}
