import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function SimplePage({
  title,
  eyebrow,
  href,
  children,
}: {
  title: string;
  eyebrow: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#f0f7ff] to-white py-10">
          <div className="wrap max-w-4xl">
            <Breadcrumbs items={[{ name: title, href }]} />
            <p className="eyebrow mt-5">{eyebrow}</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0b1220] sm:text-5xl">{title}</h1>
          </div>
        </section>
        <section className="py-10">
          <div className="wrap prose-de max-w-4xl">{children}</div>
        </section>
      </main>
      <Footer />
    </>
  );
}
