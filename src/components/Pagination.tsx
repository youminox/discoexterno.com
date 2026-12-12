import Link from "next/link";

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (p: number) => (p <= 1 ? `${basePath}` : `${basePath}pagina/${p}/`);
  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) {
      pages.push(p);
    }
  }

  return (
    <nav aria-label="Paginación de artículos" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
        >
          ← Anterior
        </Link>
      )}
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev && p - prev > 1;
        return (
          <span key={p} className="inline-flex items-center gap-2">
            {gap && <span className="px-1 text-slate-400">…</span>}
            {p === currentPage ? (
              <span
                aria-current="page"
                className="rounded-xl bg-[#0284c7] px-4 py-2 text-sm font-extrabold text-white"
              >
                {p}
              </span>
            ) : (
              <Link
                href={pageHref(p)}
                className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                {p}
              </Link>
            )}
          </span>
        );
      })}
      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
