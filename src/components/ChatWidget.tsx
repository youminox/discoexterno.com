"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  type AmazonStoreRegion,
  getStoredOrDetectedAmazonRegion,
} from "@/lib/amazon";
import {
  CHAT_ANON_KEY,
  CHAT_DEFAULT_WELCOME,
  CHAT_ENDPOINT,
  CHAT_STARTER_OPTIONS,
} from "@/lib/chat-constants";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface RecommendedProduct {
  id?: string;
  asin?: string | null;
  badge?: string;
  title: string;
  subtitle?: string;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  cta_label?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommended?: RecommendedArticle[];
  recommendedProducts?: RecommendedProduct[];
  options?: string[];
}

function renderMarkdownLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, idx) => {
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (m) {
      return (
        <a key={idx} href={m[2]} className="font-bold text-[#0284c7] underline hover:text-[#0369a1]">
          {m[1]}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ChatProductCard({
  product,
  onTrack,
}: {
  product: RecommendedProduct;
  onTrack: (p: RecommendedProduct) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showLiveEsPrice =
    product.live === true && product.region === "ES" && Boolean(product.price_display);

  return (
    <div className="rounded-xl border border-sky-200 bg-white p-2.5 shadow-2xs transition hover:border-[#0284c7]">
      <div className="flex items-start gap-2.5">
        {product.image_url && !imgFailed ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image_url}
              alt={product.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-lg">
            <span aria-hidden>💾</span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {product.badge && (
            <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-950">
              {product.badge}
            </span>
          )}
          <p className="mt-1 line-clamp-2 font-display text-xs font-extrabold leading-snug text-[#0b1220]">
            {product.title}
          </p>

          {showLiveEsPrice && !product.is_out_of_stock && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="font-display text-sm font-extrabold text-[#0b1220]">
                {product.price_display}
              </span>
              {product.list_price_display && product.list_price_display !== product.price_display && (
                <span className="text-[10px] text-slate-400 line-through">{product.list_price_display}</span>
              )}
              {product.savings_percentage && product.savings_percentage > 0 && (
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                  -{product.savings_percentage}%
                </span>
              )}
              {product.in_stock && (
                <span className="text-[10px] font-bold text-emerald-700">✓ En stock</span>
              )}
            </div>
          )}

          {product.live === true && product.region === "ES" && product.is_out_of_stock && (
            <p className="mt-1 text-[10px] font-extrabold text-amber-800">⚠️ Temporalmente sin stock</p>
          )}
        </div>
      </div>

      <a
        href={product.url}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        onClick={() => onTrack(product)}
        className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg bg-[#0284c7] px-3 py-1.5 font-display text-[11px] font-extrabold text-white transition hover:bg-[#0369a1]"
      >
        <span>
          {product.cta_label ||
            (product.region === "US" ? "Ver en Amazon.com" : "Ver en Amazon.es")}
        </span>
        <span aria-hidden>→</span>
      </a>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("de-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: CHAT_DEFAULT_WELCOME,
      options: CHAT_STARTER_OPTIONS,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("de_visitor_id");
    if (stored) {
      setVisitorId(stored);
    } else {
      const id = `de-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("de_visitor_id", id);
      setVisitorId(id);
    }

    setRegion(getStoredOrDetectedAmazonRegion());
    const onRegionChange = (e: Event) => {
      const next = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    const handler = () => setOpen(true);
    window.addEventListener("de-open-chat", handler);
    window.addEventListener("de-amz-region", onRegionChange);
    return () => {
      window.removeEventListener("de-open-chat", handler);
      window.removeEventListener("de-amz-region", onRegionChange);
    };
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CHAT_ANON_KEY,
          Authorization: `Bearer ${CHAT_ANON_KEY}`,
        },
        body: JSON.stringify({
          mode: "chat",
          message: clean,
          region,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: window.location.href,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "No pude procesar tu consulta en este momento. Explora nuestras guías de SSD, HDD y formateo.",
          recommended: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          recommendedProducts: Array.isArray(data.recommended_products) ? data.recommended_products : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Hubo un corte temporal de conexión. Puedes intentarlo de nuevo o explorar las categorías de DiscoExterno.com.",
          options: ["Intentar de nuevo"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function trackClick(art: RecommendedArticle) {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CHAT_ANON_KEY,
        Authorization: `Bearer ${CHAT_ANON_KEY}`,
      },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: art.slug,
        article_title: art.title,
        category: art.category,
        target_url: art.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  }

  function trackProductClick(prod: RecommendedProduct) {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CHAT_ANON_KEY,
        Authorization: `Bearer ${CHAT_ANON_KEY}`,
      },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: prod.asin || prod.id || "amazon-product",
        article_title: prod.title,
        category: "amazon_product",
        target_url: prod.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 lg:bottom-4">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir Asesor de Almacenamiento IA"
          className="flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0b1220] via-[#0369a1] to-[#0284c7] px-5 py-3.5 font-display text-sm font-extrabold text-white shadow-2xl transition hover:scale-[1.03]"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#22d3ee] text-base text-[#06131f]">
            💾
          </span>
          <span>Asesor Discos IA</span>
        </button>
      ) : (
        <div className="flex h-[540px] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#060b14] to-[#0284c7] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#22d3ee] text-lg text-[#06131f]">
                💾
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">Asesor DiscoExterno IA</p>
                <p className="text-[11px] text-white/80">SSD · HDD · Consolas · Mac · Formateo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/15 text-sm hover:bg-white/25"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6faff] p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#0284c7] text-white"
                      : "border border-[var(--line)] bg-white text-[#0b1220]"
                  }`}
                >
                  <p className="whitespace-pre-line">{renderMarkdownLinks(m.content)}</p>
                </div>

                {m.recommendedProducts && m.recommendedProducts.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0369a1]">
                      🛒 Unidades recomendadas en {region === "US" ? "Amazon.com" : "Amazon.es"}
                    </p>
                    {m.recommendedProducts.map((prod, idx) => (
                      <ChatProductCard
                        key={`${prod.asin || prod.id || prod.title}-${idx}`}
                        product={prod}
                        onTrack={trackProductClick}
                      />
                    ))}
                  </div>
                )}

                {m.recommended && m.recommended.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    {m.recommended.map((art) => (
                      <a
                        key={art.slug}
                        href={art.url}
                        onClick={() => trackClick(art)}
                        className="block rounded-xl border border-sky-200 bg-white p-2.5 text-xs transition hover:border-[#0284c7]"
                      >
                        <p className="font-bold text-[#0b1220]">{art.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#0284c7]">
                          {art.categoryName} · {art.readTime} →
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="cursor-pointer rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-left text-[11px] font-semibold text-[#0369a1] transition hover:bg-[#0284c7] hover:text-white"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs text-[var(--muted)]">
                Analizando compatibilidad y velocidades…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: SSD externo 2 TB para Mac y Windows..."
              className="flex-1 rounded-xl border border-[var(--line)] px-3 py-2 text-sm text-[#0b1220] outline-none focus:border-[#0284c7]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-xl bg-[#0284c7] px-4 py-2 font-display text-xs font-extrabold text-white transition hover:bg-[#0369a1] disabled:opacity-45"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
