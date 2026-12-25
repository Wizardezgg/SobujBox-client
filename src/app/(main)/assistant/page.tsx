"use client";

import * as React from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { MOCK_BATCHES } from "@/lib/mock-data";
import { formatBDT } from "@/lib/format";
import type { Batch } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  batches?: Batch[];
}

const PROMPTS = [
  "I need 10 kg of mango under ৳150/kg",
  "Suggest aromatic rice available now",
  "What honey or spices are open for pre-order?",
  "Best upcoming harvests in Dinajpur",
];

export default function AssistantPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am the SobujBox Harvest Assistant (previewing live Gemini integration). Ask me about seasonal crops, districts, pricing, or tell me what produce you want to pre-order.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [thinking, setThinking] = React.useState(false);

  const sendMessage = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || thinking) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setInput("");
    setThinking(true);

    setTimeout(() => {
      const q = trimmed.toLowerCase();
      const matched = MOCK_BATCHES.filter(
        (b) =>
          b.status === "open" &&
          b.availableKg > 0 &&
          (b.cropName.toLowerCase().includes(q) ||
            b.title.toLowerCase().includes(q) ||
            b.district.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            (q.includes("mango") && b.cropName.toLowerCase().includes("mango")) ||
            (q.includes("rice") && b.cropName.toLowerCase().includes("rice")) ||
            (q.includes("honey") && b.cropName.toLowerCase().includes("honey")) ||
            (q.includes("spice") && b.category === "Spice") ||
            (q.includes("fish") && b.category === "Fish"))
      ).slice(0, 3);

      const fallback = MOCK_BATCHES.filter((b) => b.status === "open" && b.availableKg > 0).slice(
        0,
        2
      );
      const picks = matched.length > 0 ? matched : fallback;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            matched.length > 0
              ? `I found ${matched.length} open harvest ${matched.length === 1 ? "batch" : "batches"} matching your request:`
              : "Here are popular open harvest batches currently accepting pre-orders on SobujBox:",
          batches: picks,
        },
      ]);
      setThinking(false);
      toast.info("Preview reply shown — connect Express + Gemini API to enable live AI.");
    }, 650);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            AI Harvest Assistant
          </h1>
          <p className="mt-1 text-sm text-muted">
            Powered by Google Gemini on the server using live open harvest batches from MongoDB.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
        <div className="max-h-[520px] space-y-5 overflow-y-auto p-5 sm:p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "assistant"
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-white"
                }`}
              >
                {msg.role === "assistant" ? (
                  <Bot className="h-4 w-4" />
                ) : (
                  <UserIcon className="h-4 w-4" />
                )}
              </span>

              <div
                className={`max-w-[85%] space-y-3 ${
                  msg.role === "user" ? "text-right" : "text-left"
                }`}
              >
                <div
                  className={`inline-block rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "assistant"
                      ? "bg-surface-muted text-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.batches && msg.batches.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {msg.batches.map((b) => (
                      <Link
                        key={b._id}
                        href={`/batches/${b._id}`}
                        className="flex items-center gap-3 rounded-xl border border-border bg-background p-2.5 text-left transition-colors hover:border-primary"
                      >
                        <img
                          src={b.image}
                          alt={b.title}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {b.title}
                          </p>
                          <p className="text-[11px] text-muted">{b.district}</p>
                          <p className="mt-0.5 text-xs font-bold text-primary">
                            {formatBDT(b.pricePerKg)}/kg · {b.availableKg} kg left
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Checking open harvests...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-border bg-background p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about mangoes, honey, rice, districts..."
            className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Send message"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
