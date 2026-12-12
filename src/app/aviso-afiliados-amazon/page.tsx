import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Declaración de transparencia sobre enlaces de afiliado de Amazon en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage title="Aviso de Afiliados de Amazon" eyebrow="Transparencia Comercial" href="/aviso-afiliados-amazon/">
      <p>
        <strong>{SITE_NAME}</strong>, propiedad de <strong>{LEGAL_OWNER}</strong> domiciliado en{" "}
        <strong>{LEGAL_LOCATION}</strong>, participa en el Programa de Afiliados de Amazon EU (Amazon.es, identificador{" "}
        <code>charlielingan-21</code>) y en el Programa de Afiliados de Amazon Services LLC (Amazon.com, identificador{" "}
        <code>charlielingan-20</code>).
      </p>

      <h2>¿Cómo funcionan nuestros enlaces?</h2>
      <ul>
        <li>
          <strong>En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los
          requisitos aplicables.</strong>
        </li>
        <li>
          El precio que pagas en Amazon es exactamente el mismo que si accedieras por tu cuenta; la comisión proviene
          exclusivamente de Amazon y nos permite financiar nuestras guías técnicas y herramientas gratuitas.
        </li>
        <li>
          Todos los enlaces hacia Amazon están marcados con los atributos <code>rel=&quot;nofollow sponsored&quot;</code>{" "}
          y se abren en una nueva pestaña para ofrecer total claridad al lector.
        </li>
      </ul>

      <p>
        Para cualquier consulta sobre nuestra política comercial o editorial, escríbenos a{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
