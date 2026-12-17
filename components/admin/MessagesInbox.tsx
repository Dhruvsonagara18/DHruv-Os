"use client";

import { useCallback, useEffect, useState } from "react";
import { MailOpen, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface MessageRow {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
  createdAt: string;
}

export function MessagesInbox() {
  const [items, setItems] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      setDbConnected(Boolean(data.dbConnected));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Failed to load messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/messages")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setError("Failed to load messages.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (id: string, status: MessageRow["status"]) => {
    setError(null);
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setSuccess(`Message marked ${status}.`);
      await load();
    } else {
      const d = await res.json();
      setError(d.error ?? "Failed to update message status.");
    }
  };

  if (loading) return <Skeleton className="h-80 w-full rounded-[14px]" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Contact Message Inbox</CardTitle>
      </CardHeader>
      <CardContent>
        <AdminDbNotice dbConnected={dbConnected} />
        <AdminFeedback error={error} success={success} />

        {items.length === 0 ? (
          <EmptyState
            icon={<MailOpen className="h-5 w-5" />}
            title="Inbox is empty"
            description="Messages submitted via /contact appear here once PostgreSQL is connected."
          />
        ) : (
          <div className="space-y-4">
            {items.map((msg) => (
              <div
                key={msg.id}
                className="space-y-3 rounded-[12px] border border-border bg-surface-elevated/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-semibold text-foreground">
                        {msg.subject}
                      </p>
                      <Badge
                        variant={
                          msg.status === "UNREAD"
                            ? "accent"
                            : msg.status === "REPLIED"
                              ? "success"
                              : "mono"
                        }
                      >
                        {msg.status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      {msg.senderName} &lt;{msg.senderEmail}&gt; •{" "}
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["READ", "REPLIED", "ARCHIVED"] as const).map((st) => (
                      <Button
                        key={st}
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatus(msg.id, st)}
                      >
                        {st}
                      </Button>
                    ))}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        await fetch(`/api/admin/messages?id=${msg.id}`, {
                          method: "DELETE",
                        });
                        await load();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted">
                  {msg.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
