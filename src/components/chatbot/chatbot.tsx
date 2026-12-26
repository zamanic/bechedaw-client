"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";

type Role = "user" | "assistant";

interface ChatListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  categoryName: string;
}

interface Message {
  role: Role;
  content: string;
  listings?: ChatListing[];
}

const QUICK_PROMPTS = ["Furniture under 10,000", "How do I sell?", "How does payment work?"];

/**
 * Floating Bechedaw Assistant chatbot (Helper Instructions — Gemini Chatbot §8).
 * Uses only React useState/useEffect/useRef and native fetch to /api/chat.
 * Gemini output is rendered as plain text (never dangerouslySetInnerHTML).
 */
export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm the Bechedaw Assistant. Ask me about finding good deals, buying and paying safely, or how to start selling.",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to the latest message when messages or loading state changes.
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  const sendText = async (textValue: string) => {
    const text = textValue.trim();
    if (!text || isLoading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        listings?: ChatListing[];
      };

      if (!response.ok) {
        throw new Error(data.error || "Could not send your message. Please try again.");
      }

      const recommended = Array.isArray(data.listings)
        ? data.listings.filter((l) => l && typeof l.id === "string" && typeof l.title === "string").slice(0, 4)
        : [];

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply || "Sorry, I didn't get a clear reply. Please try asking again.",
          listings: recommended.length ? recommended : undefined,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Sorry, your message could not be sent. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendText(input);
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label="Bechedaw Assistant chat"
          className="fixed right-4 bottom-20 z-50 flex h-[min(540px,78vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#0f766e] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-white/15">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-semibold tracking-tight">Bechedaw Assistant</h3>
                <p className="text-xs text-emerald-50/85">Here to help you find a good thing</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-emerald-50 transition hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f7faf8] p-3.5">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto rounded-br-md bg-[#0f766e] text-white"
                    : "mr-auto rounded-bl-md border border-emerald-900/10 bg-white text-slate-800 shadow-xs"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.listings?.length ? (
                  <ul className="mt-2.5 space-y-1.5 border-t border-emerald-900/10 pt-2">
                    {message.listings.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/listings/${item.id}`}
                          onClick={() => setIsOpen(false)}
                          className="block rounded-xl bg-emerald-50/80 px-2.5 py-2 transition hover:bg-emerald-100"
                        >
                          <span className="block truncate text-xs font-semibold text-emerald-900">
                            {item.title}
                          </span>
                          <span className="block text-[11px] text-emerald-800/80">
                            ৳{Number(item.price).toLocaleString("en-US")} · {item.condition}
                            {item.location ? ` · ${item.location}` : ""}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}

            {messages.length <= 2 && !isLoading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendText(prompt)}
                    className="rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <p className="flex items-center gap-2 pl-1 text-xs text-slate-500">
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
                Thinking...
              </p>
            )}

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t bg-white p-3">
            <input
              value={input}
              maxLength={2000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about finds, selling..."
              aria-label="Your message"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#0f766e] text-white transition hover:bg-[#0d6460] disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat" : "Open Bechedaw Assistant"}
        className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#0d6460]"
      >
        {isOpen ? <X className="size-4" /> : <MessageCircle className="size-4" />}
        {isOpen ? "Close chat" : "Need a hand?"}
      </button>
    </>
  );
}
