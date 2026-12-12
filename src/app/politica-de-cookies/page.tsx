import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: `Información sobre el uso de cookies técnicas, publicitarias y de afiliación en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage title="Política de Cookies" eyebrow="Uso de Cookies" href="/politica-de-cookies/">
      <p>
        Esta Política de Cookies explica cómo <strong>{SITE_NAME}</strong>, titularidad de{" "}
        <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION}), utiliza cookies y almacenamiento local del navegador.
      </p>

      <h2>Tipos de Cookies Utilizadas</h2>
      <ul>
        <li>
          <strong>Técnicas y de preferencia:</strong> permiten recordar el identificador anónimo de sesión del Asesor
          Técnico IA y la preferencia de tienda Amazon (España o EE. UU.).
        </li>
        <li>
          <strong>Publicidad (Google AdSense):</strong> Google emplea cookies publicitarias para servir y limitar la
          frecuencia de anuncios mostrados en el sitio y medir su rendimiento.
        </li>
        <li>
          <strong>Afiliación (Amazon Associates):</strong> al hacer clic en un enlace hacia Amazon.es o Amazon.com,
          Amazon puede establecer cookies propias para atribuir la referencia comercial.
        </li>
      </ul>

      <h2>Desactivación de Cookies</h2>
      <p>
        Puedes bloquear o eliminar las cookies en cualquier momento desde la configuración de tu navegador (Chrome,
        Safari, Firefox o Edge). Para consultas relacionadas escribe a{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
