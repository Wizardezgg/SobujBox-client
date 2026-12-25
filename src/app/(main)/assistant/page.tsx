"use client";

import * as React from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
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
  "What honey or spices are open?",
  "Best harvests in Dinajpur",
];

export default function AssistantPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am the SobujBox Harvest Assistant. Ask me about seasonal crops, districts, pricing, or tell me what produce you want to pre-order.",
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
      ).slice(0, 2);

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
              ? `I found ${matched.length} verified open ${matched.length === 1 ? "batch" : "batches"} matching your request:`
              : "Here are popular open harvest batches currently accepting pre-orders on SobujBox:",
          batches: picks,
        },
      ]);
      setThinking(false);
      toast.info("Preview reply shown — connect Express + Gemini API to enable live AI.");
    }, 600);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-surface-muted/70">
      <div className="mx-auto max-w-4xl space-y-7 px-4 pb-20 pt-12 sm:px-6">
        {/* Header */}
        <header className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
            <Sparkles className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
              AI Harvest Assistant
            </h1>
            <p className="text-sm text-muted sm:text-base">
              Powered by Google Gemini using live open harvest batches.
            </p>
          </div>
        </header>

        {/* Quick Prompt Chips */}
        <div className="flex flex-wrap items-center gap-2.5">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendMessage(p)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Rounded-3xl White Chat Card */}
        <section
          aria-label="AI conversation"
          className="flex flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_12px_32px_rgba(15,23,42,0.06)] dark:shadow-none"
        >
          <div className="max-h-[540px] space-y-6 overflow-y-auto p-6 md:p-8">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "items-end justify-end" : "items-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300">
                    <Bot className="h-5 w-5" />
                  </div>
                )}

                {msg.role === "user" ? (
                  <>
                    <div className="max-w-md rounded-2xl rounded-br-sm bg-[#0f172a] px-5 py-3.5 text-sm leading-relaxed text-white">
                      {msg.text}
                    </div>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                      You
                    </div>
                  </>
                ) : (
                  <div className="max-w-2xl flex-1 space-y-4 rounded-2xl rounded-tl-sm bg-surface-muted p-5">
                    <p className="text-sm leading-relaxed text-foreground">{msg.text}</p>

                    {msg.batches && msg.batches.length > 0 && (
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        {msg.batches.map((b) => (
                          <Link
                            key={b._id}
                            href={`/batches/${b._id}`}
                            className="group flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 transition-colors hover:border-sky-500"
                          >
                            <img
                              src={b.image}
                              alt={b.title}
                              className="h-16 w-16 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <p className="truncate text-sm font-bold text-foreground group-hover:text-sky-600 dark:group-hover:text-sky-400">
                                {b.title}
                              </p>
                              <p className="text-xs text-muted">{b.district}</p>
                              <p className="text-xs font-semibold tabular-nums text-orange-600 dark:text-orange-400">
                                {formatBDT(b.pricePerKg)}/kg · {b.availableKg} kg left
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex items-center gap-2 text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
                Checking open harvests...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-3 border-t border-border bg-surface px-5 py-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about seasonal harvests, districts, or ৳ budgets..."
              className="flex-1 rounded-full border-0 bg-surface-muted px-5 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white transition-colors hover:bg-orange-400 disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
