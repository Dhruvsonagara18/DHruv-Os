"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { cn } from "@/lib/utils/cn";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "What projects has Dhruv built?",
  "Explain the MovieBook architecture.",
  "What experiments are in the Playground?",
  "What technologies are verified?",
];

export function AssistantDrawer() {
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [providerLabel, setProviderLabel] = useState("Server Provider");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    function onOpenEvent() {
      setOpen(true);
    }
    window.addEventListener("dhruv-os:open-assistant", onOpenEvent);
    return () =>
      window.removeEventListener("dhruv-os:open-assistant", onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open || available !== null) return;
    fetch("/api/assistant")
      .then((res) => res.json())
      .then((data: { available?: boolean; provider?: string; model?: string }) => {
        setAvailable(Boolean(data.available));
        if (data.provider && data.model) {
          setProviderLabel(`${data.provider} / ${data.model}`);
        }
      })
      .catch(() => setAvailable(false));
  }, [open, available]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  const sendPrompt = async (text: string) => {
    const clean = text.trim();
    if (!clean || streaming) return;

    setError(null);
    idCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${idCounterRef.current}`,
      role: "user",
      content: clean,
    };
    const nextHistory = [...messages, userMsg];
    idCounterRef.current += 1;
    const assistantId = `a-${idCounterRef.current}`;
    setMessages([...nextHistory, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(
          errData.error ?? "Assistant is currently unavailable."
        );
        setMessages(nextHistory);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: `${m.content}${chunk}` } : m
          )
        );
      }
    } catch {
      setError("Network error while communicating with AI assistant.");
      setMessages(nextHistory);
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="DHruv OS AI Assistant"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-border-strong bg-surface shadow-os-overlay"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/35 bg-accent-subtle text-accent">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-foreground">
                    AI Portfolio Assistant
                  </p>
                  <p className="font-mono text-[10px] text-muted">
                    Grounded on verified DHruv OS records
                  </p>
                </div>
              </div>
              <Button
                variant="icon"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {/* Body */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
              {available === false ? (
                <div className="space-y-4 pt-4">
                  <EmptyState
                    icon={<Sparkles className="h-5 w-5 text-warning" />}
                    title="AI Provider Not Configured"
                    description="No server-side AI API key (GOOGLE_GENERATIVE_AI_API_KEY or OPENAI_API_KEY) is configured in this environment. The rest of DHruv OS operates completely independently."
                  />
                  <div className="rounded-[12px] border border-border bg-surface-elevated/60 p-4 text-xs leading-5 text-muted">
                    <p className="flex items-center gap-1.5 font-semibold text-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-success" />
                      Zero Client Key Exposure
                    </p>
                    <p className="mt-1">
                      When enabled, prompts route through <code className="font-mono text-foreground">/api/assistant</code> using the Vercel AI SDK with Zod validation, rate limiting, and verified DB grounding.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {messages.length === 0 ? (
                    <div className="space-y-4">
                      <div className="rounded-[12px] border border-border bg-surface-elevated/60 p-3.5 text-xs leading-5 text-muted">
                        Ask questions about Dhruv Sonagara&apos;s verified projects, system architectures, or engineering labs. Missing facts are never fabricated.
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                          Suggested Questions
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {SUGGESTED_PROMPTS.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => void sendPrompt(q)}
                              className="rounded-[10px] border border-border bg-surface px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "rounded-[12px] px-3.5 py-2.5 text-sm leading-6",
                        msg.role === "user"
                          ? "ml-8 bg-accent-subtle text-foreground border border-accent/25"
                          : "mr-4 bg-surface-elevated text-foreground border border-border"
                      )}
                    >
                      <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {msg.role === "user" ? "You" : "DHruv OS Assistant"}
                      </p>
                      <p className="whitespace-pre-wrap text-xs leading-5">
                        {msg.content || (streaming ? "Thinking..." : "")}
                      </p>
                    </div>
                  ))}

                  {error ? (
                    <p className="rounded-lg border border-danger/30 bg-danger-subtle/50 px-3 py-2 text-xs text-danger">
                      {error}
                    </p>
                  ) : null}
                </>
              )}
            </div>

            {/* Footer Input */}
            <div className="border-t border-border bg-surface-elevated/40 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="mono">{providerLabel}</Badge>
                <Badge variant={available ? "success" : "warning"} dot>
                  {available ? "Ready" : "Unavailable"}
                </Badge>
              </div>
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="text"
                  disabled={!available || streaming}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    available
                      ? "Ask about MovieBook, GRANTLY, Playground..."
                      : "Configure API key to enable chat..."
                  }
                  aria-label="Ask AI Portfolio Assistant"
                  className="h-10 flex-1 rounded-[10px] border border-border bg-surface px-3 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-50"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!available || streaming || !input.trim()}
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function openAssistantDrawer() {
  window.dispatchEvent(new CustomEvent("dhruv-os:open-assistant"));
}
