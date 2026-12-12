import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="wrap py-24 text-center">
          <p className="eyebrow">Error 404</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-[#0b1220] sm:text-5xl">
            Esta ruta no está disponible
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--muted)]">
            Es posible que la guía haya sido consolidada en una versión más actualizada. Explora nuestras categorías de
            SSD externos, discos duros HDD, consolas y soluciones técnicas.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              Volver al inicio
            </Link>
            <Link href="/ssd-externos/" className="btn btn-ghost">
              Ver SSD Externos
            </Link>
            <Link href="/formateo-y-soluciones/" className="btn btn-ghost">
              Formateo y Errores
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
