import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Cpu,
  FolderGit2,
  GraduationCap,
  Inbox,
  Settings,
  User,
} from "lucide-react";
import { AdminDbNotice } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { checkDatabaseHealth, getPrisma } from "@/lib/db/prisma";

export const metadata = {
  title: "Control Room Overview",
};

export default async function AdminOverviewPage() {
  const db = await checkDatabaseHealth();
  const prisma = db.connected ? getPrisma() : null;

  let counts = {
    projects: 0,
    posts: 0,
    unreadMessages: 0,
    skills: 0,
    education: 0,
    experience: 0,
    achievements: 0,
  };

  if (prisma) {
    try {
      const [
        projects,
        posts,
        unreadMessages,
        skills,
        education,
        experience,
        achievements,
      ] = await Promise.all([
        prisma.project.count(),
        prisma.blogPost.count(),
        prisma.contactMessage.count({ where: { status: "UNREAD" } }),
        prisma.technology.count(),
        prisma.education.count(),
        prisma.experience.count(),
        prisma.achievement.count(),
      ]);
      counts = {
        projects,
        posts,
        unreadMessages,
        skills,
        education,
        experience,
        achievements,
      };
    } catch {
      // Keep zero counts on query fallback
    }
  }

  const cards = [
    {
      title: "Profile & Resume",
      href: "/admin/profile",
      icon: User,
      stat: db.connected ? "Managed" : "Baseline",
      desc: "Bio, headline, contact email, social URLs, and public visibility.",
    },
    {
      title: "Education",
      href: "/admin/education",
      icon: GraduationCap,
      stat: `${counts.education} entries`,
      desc: "Institutions, degrees, departments, and verified grades.",
    },
    {
      title: "Projects & Architecture",
      href: "/admin/projects",
      icon: FolderGit2,
      stat: `${counts.projects} projects`,
      desc: "Case studies, tech stacks, React Flow nodes/edges, and status.",
    },
    {
      title: "Skills Catalog",
      href: "/admin/skills",
      icon: Cpu,
      stat: `${counts.skills} skills`,
      desc: "Categorized technologies without arbitrary progress bars.",
    },
    {
      title: "Experience & Awards",
      href: "/admin/experience",
      icon: Award,
      stat: `${counts.experience + counts.achievements} records`,
      desc: "Internships, roles, verified achievements, and proof links.",
    },
    {
      title: "Engineering Journal",
      href: "/admin/journal",
      icon: BookOpen,
      stat: `${counts.posts} articles`,
      desc: "Markdown articles, tags, categories, and draft/publish state.",
    },
    {
      title: "Contact Inbox",
      href: "/admin/messages",
      icon: Inbox,
      stat: `${counts.unreadMessages} unread`,
      desc: "Review incoming messages and triage UNREAD / READ / REPLIED.",
    },
    {
      title: "Site Settings",
      href: "/admin/settings",
      icon: Settings,
      stat: "Config",
      desc: "Module visibility switches, SEO metadata, and GitHub handle.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Control Room Overview
        </h1>
        <p className="text-sm text-muted">
          Manage every public DHruv OS module from one authenticated workspace.
        </p>
      </div>

      <AdminDbNotice dbConnected={db.connected} />

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="group flex">
              <Card variant="interactive" className="flex w-full flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <Badge variant="mono">{item.stat}</Badge>
                  </div>
                  <CardTitle className="mt-3 text-base transition-colors group-hover:text-accent">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-end justify-between gap-3 pt-0">
                  <p className="text-xs leading-5 text-muted">{item.desc}</p>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
