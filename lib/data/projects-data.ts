export type ArchLayer = "CLIENT" | "API" | "SERVICE" | "DATABASE" | "EXTERNAL";

export interface ArchNodeData {
  id: string;
  label: string;
  layer: ArchLayer;
  summary: string;
  techStack: string[];
  x: number;
  y: number;
}

export interface ArchEdgeData {
  id: string;
  source: string;
  target: string;
  label: string;
  animated?: boolean;
}

export interface ProjectFeatureItem {
  title: string;
  description: string;
  verifiedImplemented: boolean;
}

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  repoName: string;
  repoUrl: string;
  liveUrl?: string;
  status: "LOCAL_FULLSTACK" | "DEPLOYED";
  statusLabel: string;
  verification: "VERIFIED" | "DEPLOYED";
  timelineLabel: string;
  stack: string[];
  problemStatement: string;
  motivation: string;
  frontendNotes: string;
  backendNotes: string;
  databaseNotes: string;
  apiNotes: string;
  challenges: string;
  decisions: string;
  solutions: string;
  futureImprovements: string[];
  features: ProjectFeatureItem[];
  architectureNodes: ArchNodeData[];
  architectureEdges: ArchEdgeData[];
}

export const PROJECT_CASE_STUDIES: ProjectCaseStudy[] = [
  {
    slug: "moviebook",
    title: "MovieBook",
    tagline: "Full-stack movie discovery, review, and relational DBMS platform",
    summary:
      "An IMDb & Letterboxd-inspired movie discovery and review application engineered around a 17-table 3NF MySQL schema, Node.js/Express REST API, and React + Vite client.",
    repoName: "Dhruvsonagara18/MovieBook",
    repoUrl: "https://github.com/Dhruvsonagara18/MovieBook",
    status: "LOCAL_FULLSTACK",
    statusLabel: "Local Full-Stack Build",
    verification: "VERIFIED",
    timelineLabel: "College DBMS Project (Verified Source)",
    stack: [
      "React 18",
      "Vite",
      "React Router v7",
      "Tailwind CSS",
      "Recharts",
      "Node.js",
      "Express",
      "MySQL (InnoDB)",
      "JWT",
    ],
    problemStatement:
      "Most introductory movie apps rely on flat JSON files or denormalized tables, making multi-entity queries (cast credits, awards, multi-genre similarity, watchlists, and aggregate review analytics) fragile and hard to maintain.",
    motivation:
      "Designed to demonstrate rigorous Third Normal Form (3NF) relational database modeling alongside a responsive React discovery interface and live SQL analytical reporting.",
    frontendNotes:
      "Built with React 18, Vite 6, React Router v7, Tailwind CSS, Lucide icons, and Recharts. Implements routes for catalog browsing (/movies), movie details (/movies/:id), genre exploration (/genres), multi-list playlists (/watchlist), user profiles (/profile), cast pages (/people/:id), and admin/DBMS dashboards (/admin, /admin/reports, /dbms).",
    backendNotes:
      "Node.js + Express 4 server using mysql2/promise connection pooling, bcryptjs password hashing, JWT authentication, CORS middleware, and optional Axios integration with TMDB for live movie imports.",
    databaseNotes:
      "MySQL (InnoDB) schema with 17 normalized tables in 3NF: core entities (movies, users, people, production_companies, awards, genres, languages), weak entities (ratings, reviews, trailers, watchlists), and 6 M:N junction tables (movie_genres, movie_credits, movie_companies, movie_languages, movie_awards, watchlist_movies) with ON DELETE CASCADE referential integrity, plus precompiled stored procedures (sp_get_movie_details, sp_get_top_movies) and views (vw_movie_catalog, vw_top_rated_movies, vw_user_stats).",
    apiNotes:
      "Modular Express routers mounted in server.js: /api/auth, /api/movies, /api (ratings), /api/reviews, /api/watchlists, /api/people, /api/admin, and /api/health.",
    challenges:
      "Computing dynamic movie recommendations and multi-table DBMS reports efficiently without duplicating rating aggregates or leaving orphaned junction rows when catalog items are deleted.",
    decisions:
      "Enforced ON DELETE CASCADE across junction and weak entities, centralized rating aggregation inside SQL views (vw_movie_catalog), and separated academic SQL reports into parameterized backend queries.",
    solutions:
      "Implemented shared-genre relational similarity queries (JOIN movie_genres + GROUP BY movie_id) and 8 interactive SQL analytical reports accessible via /admin/reports.",
    futureImprovements: [
      "Deploy a hosted MySQL + Express instance for live public access outside local XAMPP.",
      "Add automated API integration tests covering JWT auth and cascading deletes.",
      "Introduce cursor-based pagination and query caching on heavy catalog searches.",
    ],
    features: [
      {
        title: "17-Table 3NF Relational Schema",
        description:
          "Normalized entities, weak entities, M:N junction tables, stored procedures, and SQL views in MySQL InnoDB.",
        verifiedImplemented: true,
      },
      {
        title: "8 Live SQL Academic Reports",
        description:
          "Interactive JOIN, GROUP BY, HAVING, and outer-join reports for ratings, genres, box office net, and unreviewed titles.",
        verifiedImplemented: true,
      },
      {
        title: "Multi-Filter Catalog & Similar Movies",
        description:
          "Search, genre, year, and rating filters plus shared-genre recommendation queries.",
        verifiedImplemented: true,
      },
      {
        title: "Role-Based Admin & TMDB Import",
        description:
          "JWT-authenticated admin CRUD, Recharts KPI visualizations, user/review moderation, and optional TMDB import.",
        verifiedImplemented: true,
      },
    ],
    architectureNodes: [
      {
        id: "mb-client",
        label: "React + Vite SPA",
        layer: "CLIENT",
        summary:
          "React 18 + React Router v7 interface with catalog filters, watchlist playlists, Recharts admin views, and DBMS report runner.",
        techStack: ["React 18", "Vite 6", "React Router v7", "Tailwind CSS", "Recharts"],
        x: 40,
        y: 120,
      },
      {
        id: "mb-api",
        label: "Express REST Gateway",
        layer: "API",
        summary:
          "7 modular Express routers (/api/auth, /api/movies, /api/reviews, /api/watchlists, /api/people, /api/admin, ratings) with CORS & JSON middleware.",
        techStack: ["Node.js", "Express 4", "JWT", "bcryptjs"],
        x: 340,
        y: 120,
      },
      {
        id: "mb-services",
        label: "Controllers & SQL Reports",
        layer: "SERVICE",
        summary:
          "Business logic, parameterized 8-report SQL engine, and connection-pooled query execution via mysql2/promise.",
        techStack: ["mysql2/promise", "Stored Procedures", "SQL Views"],
        x: 640,
        y: 45,
      },
      {
        id: "mb-db",
        label: "MySQL 3NF Database",
        layer: "DATABASE",
        summary:
          "17 InnoDB tables with ON DELETE CASCADE referential integrity, views (vw_movie_catalog, vw_user_stats), and stored procedures.",
        techStack: ["MySQL", "InnoDB", "3NF Schema"],
        x: 640,
        y: 225,
      },
      {
        id: "mb-tmdb",
        label: "TMDB API (Optional)",
        layer: "EXTERNAL",
        summary:
          "Optional external metadata import called from admin routes via Axios when configured.",
        techStack: ["Axios", "TMDB REST API"],
        x: 340,
        y: 295,
      },
    ],
    architectureEdges: [
      {
        id: "mb-e1",
        source: "mb-client",
        target: "mb-api",
        label: "HTTP / JSON + JWT",
        animated: true,
      },
      {
        id: "mb-e2",
        source: "mb-api",
        target: "mb-services",
        label: "Route Dispatch",
      },
      {
        id: "mb-e3",
        source: "mb-services",
        target: "mb-db",
        label: "Pooled SQL Queries",
        animated: true,
      },
      {
        id: "mb-e4",
        source: "mb-api",
        target: "mb-tmdb",
        label: "Optional Admin Import",
      },
    ],
  },
  {
    slug: "grantly",
    title: "GRANTLY",
    tagline: "Unified scholarship discovery, eligibility evaluation & tracker platform",
    summary:
      "A 20-view React + Vite student scholarship discovery platform deployed on Vercel, featuring a deterministic multi-criteria eligibility engine, deadline urgency radar, comparison studio, and document readiness tracker.",
    repoName: "Dhruvsonagara18/GRANTLY",
    repoUrl: "https://github.com/Dhruvsonagara18/GRANTLY",
    liveUrl: "https://grantly-peach.vercel.app/",
    status: "DEPLOYED",
    statusLabel: "Live Deployment",
    verification: "DEPLOYED",
    timelineLabel: "Deployed Web Application (Verified Source)",
    stack: [
      "React 18",
      "Vite",
      "React Router v6",
      "Tailwind CSS",
      "Framer Motion",
      "Recharts",
      "LocalStorage",
      "Vercel",
    ],
    problemStatement:
      "Students searching for scholarships across government portals and private foundations face scattered deadlines, unclear eligibility rules, and opaque percentage scores that imply false certainty.",
    motivation:
      "Centralize curated scholarship opportunities alongside an auditable, deterministic eligibility engine that explicitly separates verified qualifications from missing documentation.",
    frontendNotes:
      "React 18 SPA with React Router DOM v6 across 20 application views (Landing, Dashboard, Explore, ScholarshipDetails, Applications, Compare, Documents, Deadlines, Calendar, Assistant, Planner, Quiz, Insights, Notifications, Profile, Settings, Login, Signup, Onboarding, Saved). Uses Framer Motion, Recharts charts, Lucide icons, and Light/Dark Tailwind theming.",
    backendNotes:
      "Engineered as a zero-backend static SPA deployed on Vercel (with vercel.json SPA rewrites). Client-side AppContext coordinates state, eligibility evaluation, and deadline bucketing without requiring an external API server.",
    databaseNotes:
      "Uses a curated in-app scholarship dataset (scholarships.js) paired with browser LocalStorage persistence (storage.js) and schema rehydration—explicitly documented as client-side persistence rather than a remote database.",
    apiNotes:
      "Pure client-side deterministic modules: eligibility.js (9-criteria verdict engine) and deadline.js (URGENT <= 3d, UPCOMING <= 7d, LATER, ARCHIVED categorization).",
    challenges:
      "Presenting eligibility feedback honestly without misleading students, handling profile avatar uploads within LocalStorage quota limits, and keeping deep SPA routes working on static hosting.",
    decisions:
      "Implemented three distinct eligibility verdicts (Eligible, Potentially Eligible, Not Eligible) with gap advisories; added client-side HTML5 <canvas> image cropping/compression (~25KB JPEG at 280x280) for avatars; configured vercel.json SPA fallback rewrites.",
    solutions:
      "Built multi-dimensional Explore filters, 3-scholarship side-by-side comparison, interactive monthly deadline calendar, document readiness checklist, and 60-second discovery quiz.",
    futureImprovements: [
      "Migrate LocalStorage state and simulated authentication to a real PostgreSQL + Auth.js backend.",
      "Add automated server-side verification checks for external scholarship portal links and cycles.",
      "Write unit test coverage for all 9 eligibility evaluation edge cases.",
    ],
    features: [
      {
        title: "Deterministic 3-State Eligibility Engine",
        description:
          "Evaluates education tier, stream, CGPA cutoff, family income ceiling, domicile, and category into Eligible / Potentially Eligible / Not Eligible verdicts.",
        verifiedImplemented: true,
      },
      {
        title: "20-View Scholarship Workspace",
        description:
          "Explore filters, side-by-side 3-way comparison studio, readiness score, application tracker, and monthly deadline calendar.",
        verifiedImplemented: true,
      },
      {
        title: "Client-Side Canvas Avatar Compression",
        description:
          "Validates file type/size (< 2MB) and center-crops profile photos on HTML5 <canvas> to fit LocalStorage safely.",
        verifiedImplemented: true,
      },
      {
        title: "Transparent Architecture Disclosures",
        description:
          "Explicitly marks indicative compatibility estimates and client-side storage boundaries rather than faking backend guarantees.",
        verifiedImplemented: true,
      },
    ],
    architectureNodes: [
      {
        id: "gr-ui",
        label: "20-View React SPA",
        layer: "CLIENT",
        summary:
          "React 18 + Tailwind + Framer Motion + Recharts views served via Vercel SPA rewrites.",
        techStack: ["React 18", "React Router v6", "Framer Motion", "Recharts"],
        x: 40,
        y: 120,
      },
      {
        id: "gr-context",
        label: "AppContext State",
        layer: "API",
        summary:
          "Centralized state coordinator managing tracked applications, document checklists, theme, and onboarding state.",
        techStack: ["React Context", "Hooks"],
        x: 330,
        y: 120,
      },
      {
        id: "gr-engines",
        label: "Eligibility & Deadline Engines",
        layer: "SERVICE",
        summary:
          "Deterministic 9-criteria calculateEligibility() evaluator and dynamic deadline urgency classifier.",
        techStack: ["eligibility.js", "deadline.js"],
        x: 620,
        y: 45,
      },
      {
        id: "gr-storage",
        label: "Catalog & LocalStorage",
        layer: "DATABASE",
        summary:
          "Curated scholarship dataset (scholarships.js) merged with client-side LocalStorage persistence (storage.js).",
        techStack: ["LocalStorage", "HTML5 Canvas"],
        x: 620,
        y: 225,
      },
    ],
    architectureEdges: [
      {
        id: "gr-e1",
        source: "gr-ui",
        target: "gr-context",
        label: "Actions & Filters",
        animated: true,
      },
      {
        id: "gr-e2",
        source: "gr-context",
        target: "gr-engines",
        label: "Evaluate Criteria",
        animated: true,
      },
      {
        id: "gr-e3",
        source: "gr-context",
        target: "gr-storage",
        label: "Rehydrate & Persist",
      },
    ],
  },
];
