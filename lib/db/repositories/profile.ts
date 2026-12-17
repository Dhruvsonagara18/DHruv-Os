import { getPrisma } from "@/lib/db/prisma";
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export interface PublicProfileData {
  fullName: string;
  headline: string;
  shortBio: string | null;
  location: string;
  githubUrl: string;
  education: {
    id: string;
    institution: string;
    degree: string;
    department: string | null;
    location: string | null;
    isCurrent: boolean;
  }[];
  experiencesCount: number;
  achievementsCount: number;
  technologies: { id: string; name: string; category: string }[];
  dataSource: "database" | "verified-baseline";
}

const VERIFIED_BASELINE_PROFILE: PublicProfileData = {
  fullName: OWNER_IDENTITY.ownerName,
  headline: `${OWNER_IDENTITY.program} • ${OWNER_IDENTITY.institution}`,
  shortBio: null,
  location: OWNER_IDENTITY.institution,
  githubUrl: OWNER_IDENTITY.githubUrl,
  education: [
    {
      id: "svnit-baseline",
      institution:
        "Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat",
      degree: "Bachelor of Technology (B.Tech)",
      department: "Computer Science and Engineering",
      location: "Surat, Gujarat, India",
      isCurrent: true,
    },
  ],
  experiencesCount: 0,
  achievementsCount: 0,
  technologies: [],
  dataSource: "verified-baseline",
};

export async function getPublicProfileData(): Promise<PublicProfileData> {
  const prisma = getPrisma();
  if (!prisma) {
    return VERIFIED_BASELINE_PROFILE;
  }

  try {
    const [profile, education, experiencesCount, achievementsCount, technologies] =
      await Promise.all([
        prisma.profile.findUnique({ where: { id: "primary" } }),
        prisma.education.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.experience.count({ where: { isPublished: true } }),
        prisma.achievement.count({ where: { isPublished: true } }),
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
      location: profile.location,
      githubUrl: profile.githubUrl ?? OWNER_IDENTITY.githubUrl,
      education:
        education.length > 0
          ? education.map((e) => ({
              id: e.id,
              institution: e.institution,
              degree: e.degree,
              department: e.department,
              location: e.location,
              isCurrent: e.isCurrent,
            }))
          : VERIFIED_BASELINE_PROFILE.education,
      experiencesCount,
      achievementsCount,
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
