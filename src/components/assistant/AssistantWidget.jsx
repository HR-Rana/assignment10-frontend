"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  MapPin,
  RotateCcw,
  Search,
  SendHorizontal,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { Spinner } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatBDT, imageUrl } from "@/lib/format";
import { onOpenAssistant } from "./assistantBus";

const SUGGESTIONS = [
  "Laptop under ৳50,000 for university",
  "Good phone for photography under ৳30,000",
  "Bike for my daily commute in Dhaka",
  "Gift ideas under ৳2,000",
  "Furniture for a new flat",
];

const MAX_HISTORY = 10;

let messageCounter = 0;
function nextId() {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

function providerLabel(provider) {
  if (provider === "gemini") return "Gemini AI · grounded in live listings";
  if (provider === "local") return "Smart catalogue search";
  if (provider === "local-fallback") return "Catalogue fallback";
  return "";
}

function ProviderIcon({ provider }) {
  if (provider === "gemini") return <Sparkles className="h-3 w-3 text-coral-500" />;
  return <Search className="h-3 w-3" />;
}

function RecommendationCard({ item, onOpen }) {
  return (
    <Link
      href={`/listings/${item.id}`}
      onClick={onOpen}
      className="group flex gap-2.5 rounded-2xl border border-base-300/80 bg-base-100 p-2 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-600/40 hover:shadow-md"
    >
      <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-200">
        <SmartImage src={item.image || imageUrl(item.images)} alt={item.title} className="h-full w-full object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-extrabold leading-snug text-base-content line-clamp-2 group-hover:text-brand-800">
          {item.title}
        </span>
        <span className="mt-0.5 block text-[13px] font-extrabold text-brand-900">{formatBDT(item.price)}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-base-content/50">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {item.conditionLabel || item.condition} · {item.location}
          </span>
        </span>
      </span>
    </Link>
  );
}

function AssistantMessage({ message, onRetry, onNavigate, retryDisabled }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
          <p className="whitespace-pre-line break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white">
        <Bot className="h-4 w-4" />
      </span>
      <div className="min-w-0 max-w-[88%]">
        <div
          className={`rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
            message.error
              ? "border border-rose-200 bg-rose-50 text-rose-800"
              : "border border-base-300/70 bg-base-200/60 text-base-content/85"
          }`}
        >
          <p className="whitespace-pre-line break-words">{message.content}</p>

          {message.warning && (
            <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-amber-50 px-2.5 py-2 text-[11px] font-medium leading-relaxed text-amber-800">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {message.warning}
            </p>
          )}

          {message.error && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retryDisabled}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" /> Try again
            </button>
          )}
        </div>

        {message.recommendations?.length > 0 && (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {message.recommendations.map((item) => (
              <RecommendationCard key={item.id} item={item} onOpen={onNavigate} />
            ))}
          </div>
        )}

        {message.provider && (
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-base-100 px-2 py-0.5 text-[10px] font-bold text-base-content/45">
            <ProviderIcon provider={message.provider} /> {providerLabel(message.provider)}
          </p>
        )}
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-2" role="status" aria-label="Bechedaw Assistant is typing">
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-base-300/70 bg-base-200/60 px-4 py-3.5 shadow-sm">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-700/70"
            style={{ animationDelay: `${dot * 140}ms` }}
          />
        ))}
        <span className="ml-1.5 text-xs font-semibold text-base-content/50">Searching real listings…</span>
      </div>
    </div>
  );
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const sendingRef = useRef(false);
  sendingRef.current = sending;

  /* Open requests from the navbar, hero, Why Choose section, etc. */
  useEffect(() => {
    return onOpenAssistant((detail) => {
      setOpen(true);
      if (detail?.prompt) {
        // Wait for the panel to mount, then send the suggested prompt.
        setTimeout(() => document.getElementById("assistant-send-suggestion")?.click(), 0);
      }
    });
  }, []);

  /* Load assistant status (Gemini vs local) the first time the panel opens. */
  useEffect(() => {
    if (!open || status) return;
    let active = true;
    api("/assistant/status")
      .then((data) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setStatus({ aiConfigured: false, model: null });
      });
    return () => {
      active = false;
    };
  }, [open, status]);

  /* Escape closes the panel. */
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  /* Focus the input and scroll to the latest message whenever the panel opens. */
  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 180);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [messages, sending, open]);

  const send = useCallback(
    async (rawText, baseMessages) => {
      const text = String(rawText ?? "").trim();
      if (!text || sendingRef.current) return;
      if (text.length < 2) return;

      const current = baseMessages || messages;
      const history = current
        .filter((message) => !message.error)
        .slice(-MAX_HISTORY)
        .map(({ role, content }) => ({ role, content }));

      const userMessage = { id: nextId(), role: "user", content: text };
      setMessages([...current, userMessage]);
      setInput("");
      setSending(true);
      sendingRef.current = true;

      try {
        const data = await api("/assistant/chat", {
          method: "POST",
          body: { message: text, history },
        });
        setMessages((previous) => [
          ...previous,
          {
            id: nextId(),
            role: "assistant",
            content: data.reply || "I couldn't put together an answer this time. Could you rephrase your question?",
            recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
            provider: data.provider,
            warning: data.warning || "",
          },
        ]);
      } catch (error) {
        const friendly =
          error?.status === 429
            ? "You're sending messages a little too fast. Please wait a few seconds and try again."
            : error?.message || "Sorry, I couldn't reach the assistant just now. Please try again.";
        setMessages((previous) => [
          ...previous,
          { id: nextId(), role: "assistant", content: friendly, error: true },
        ]);
      } finally {
        setSending(false);
        sendingRef.current = false;
      }
    },
    [messages],
  );

  const retry = useCallback(() => {
    if (sendingRef.current) return;
    let userIndex = -1;
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "user") {
        userIndex = index;
        break;
      }
    }
    if (userIndex === -1) return;
    const text = messages[userIndex].content;
    const trimmed = messages.slice(0, userIndex);
    send(text, trimmed);
  }, [messages, send]);

  const resetChat = () => {
    if (sending) return;
    setMessages([]);
    setInput("");
    setOpen(true);
  };

  const submitForm = (event) => {
    event.preventDefault();
    send(input);
  };

  const subtitle = status
    ? status.aiConfigured
      ? `Gemini connected${status.model ? ` · ${status.model}` : ""}`
      : "Smart catalogue search · real listings only"
    : "Your AI shopping guide";

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 12 }}
            onClick={() => setOpen(true)}
            aria-label="Open Bechedaw Assistant"
            aria-expanded={open}
            className="no-print group fixed bottom-4 right-4 z-[80] inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-brand-800 to-brand-600 py-3 pl-3 pr-4 text-white shadow-[0_16px_40px_rgba(15,118,110,0.45)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_48px_rgba(15,118,110,0.55)] sm:bottom-6 sm:right-6"
          >
            <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <Bot className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-brand-700 bg-emerald-400" />
            </span>
            <span className="flex flex-col text-left leading-tight">
              <span className="text-sm font-extrabold">Ask Bechedaw</span>
              <span className="text-[10px] font-semibold text-white/70">AI shopping assistant</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.aside
            key="assistant-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Bechedaw Assistant chat"
            className="no-print fixed bottom-3 right-3 z-[90] flex h-[min(660px,calc(100dvh-1.5rem))] w-[min(430px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-base-300/80 bg-base-100 shadow-[0_30px_80px_rgba(22,48,43,0.28)] sm:bottom-6 sm:right-6"
          >
            {/* Header */}
            <div className="relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 px-4 py-3.5 text-white">
              <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-coral-500/25 blur-2xl" aria-hidden="true" />
              <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Bot className="h-5 w-5" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-brand-800 bg-emerald-400" />
              </span>
              <div className="relative min-w-0 flex-1">
                <p className="text-sm font-extrabold leading-tight">Bechedaw Assistant</p>
                <p className="truncate text-[11px] font-medium text-white/70">{subtitle}</p>
              </div>
              <button
                type="button"
                onClick={resetChat}
                disabled={sending || messages.length === 0}
                title="New chat"
                aria-label="Start a new chat"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-sand-50/60 px-3.5 py-4" aria-live="polite">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-base-300/70 bg-base-200/60 px-3.5 py-2.5 text-sm leading-relaxed text-base-content/85 shadow-sm">
                      <p className="font-extrabold text-base-content">Assalamu alaikum! I&apos;m Bechedaw Assistant. 👋</p>
                      <p className="mt-1.5">
                        Tell me what you&apos;re looking for — a product, a category, your budget or the condition you
                        want — and I&apos;ll search the live Bechedaw catalogue for you.
                      </p>
                      <p className="mt-2 text-xs text-base-content/55">
                        I only recommend real listings with real prices. I never invent products.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-base-content/40">
                      Try asking
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((suggestion, index) => (
                        <button
                          key={suggestion}
                          id={index === 0 ? "assistant-send-suggestion" : undefined}
                          type="button"
                          onClick={() => send(suggestion)}
                          disabled={sending}
                          className="rounded-full border border-brand-700/20 bg-base-100 px-3 py-1.5 text-left text-xs font-bold text-brand-800 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-600 hover:bg-brand-50 disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-2xl border border-dashed border-base-300 bg-base-100/70 px-3.5 py-3 text-[11px] leading-relaxed text-base-content/55">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-500" />
                    <p>
                      <span className="font-bold text-base-content/75">How it works:</span> the assistant searches
                      Bechedaw&apos;s approved listings in MongoDB and uses Google Gemini (when configured) to explain
                      the best matches. Prices, photos and availability always come from the database.
                    </p>
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <AssistantMessage
                  key={message.id}
                  message={message}
                  onRetry={retry}
                  onNavigate={() => setOpen(false)}
                  retryDisabled={sending}
                />
              ))}

              {sending && <TypingBubble />}
            </div>

            {/* Input */}
            <form onSubmit={submitForm} className="border-t border-base-200 bg-base-100 p-3">
              <div className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="sr-only">Message Bechedaw Assistant</span>
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        send(input);
                      }
                    }}
                    maxLength={700}
                    placeholder="Ask about a product, budget or category…"
                    className="field-textarea !max-h-28 !min-h-11 resize-none !py-2.5 text-sm"
                  />
                </label>
                <button
                  type="submit"
                  disabled={sending || input.trim().length < 2}
                  aria-label="Send message"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                >
                  {sending ? <Spinner /> : <SendHorizontal className="h-4 w-4" />}
                </button>
              </div>
              <p className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[10px] font-medium text-base-content/40">
                <span>Only real Bechedaw listings are recommended.</span>
                <span>{input.length}/700</span>
              </p>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
