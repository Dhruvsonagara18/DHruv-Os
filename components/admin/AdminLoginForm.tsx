"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { DhruvMonogram } from "@/components/brand/DhruvBrand";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/States";

export function AdminLoginForm({
  nextPath,
  dbConfigured,
  authConfigured,
}: {
  nextPath: string;
  dbConfigured: boolean;
  authConfigured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <DhruvMonogram size={28} />
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                Control Room
              </span>
            </div>
            <Badge variant={dbConfigured && authConfigured ? "success" : "warning"} dot>
              {dbConfigured && authConfigured ? "Ready" : "Setup Pending"}
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground">
            Administrator Sign In
          </h1>
          <CardDescription>
            Protected server-side session authentication for DHruv OS CMS.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!dbConfigured || !authConfigured ? (
            <div className="rounded-[12px] border border-warning/35 bg-warning-subtle/40 p-3.5 text-xs leading-5 text-muted">
              <p className="font-semibold text-foreground">
                Environment Configuration Required
              </p>
              <p className="mt-1">
                Configure <code className="font-mono text-foreground">DATABASE_URL</code> and{" "}
                <code className="font-mono text-foreground">AUTH_SECRET</code> in{" "}
                <code className="font-mono text-foreground">.env.local</code>, run{" "}
                <code className="font-mono text-foreground">npm run db:push && npm run db:seed</code>, then sign in.
              </p>
            </div>
          ) : null}

          {error ? <ErrorState title="Sign-In Blocked" description={error} /> : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="owner@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              className="w-full"
              isLoading={submitting}
              rightIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              Sign In to Control Room
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
