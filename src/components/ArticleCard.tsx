import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/content";

export default function ArticleCard({
  article,
  categoryName,
}: {
  article: ArticleIndexEntry;
  categoryName?: string;
}) {
  const isTransactional = article.type === "transactional";

  return (
    <Link
      href={article.path}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-lg"
    >
      {article.image?.src ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0b1220]">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-[#0b1220]/85 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#38bdf8] backdrop-blur-xs">
            {isTransactional ? "Comparativa" : "Guía Técnica"}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-gradient-to-r from-[#f0f7ff] to-[#f8fafc] px-5 py-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0369a1]">
            {categoryName || article.category}
          </span>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#475569] ring-1 ring-slate-200">
            {isTransactional ? "Comparativa" : "Guía"} · {article.readingMinutes} min
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {article.image?.src && (
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0369a1]">
              {categoryName || article.category}
            </p>
          )}
          <h3 className="mt-1.5 font-display text-lg font-extrabold leading-snug text-[#0b1220] transition group-hover:text-[#0284c7]">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">{article.excerpt}</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#0284c7]">
          <span>Leer análisis completo</span>
          <span aria-hidden className="transition group-hover:translate-x-1">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
