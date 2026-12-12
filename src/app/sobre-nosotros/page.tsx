import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Técnica",
  description: `Conoce el equipo editorial y la metodología técnica de evaluación de unidades SSD y HDD externos en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <SimplePage title="Sobre Nosotros y Metodología Editorial" eyebrow="Transparencia y Rigor Técnico" href="/sobre-nosotros/">
      <p>
        <strong>{SITE_NAME}</strong> es una publicación especializada en hardware de almacenamiento externo, respaldo de
        datos y diagnóstico técnico para usuarios domésticos, gamers, fotógrafos, editores de vídeo y profesionales TI.
        El sitio web pertenece y es operado por <strong>{LEGAL_OWNER}</strong>, domiciliado en{" "}
        <strong>{LEGAL_LOCATION}</strong> (contacto directo: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>

      <h2>Nuestra Metodología Técnica de Evaluación</h2>
      <p>
        A diferencia de listados superficiales basados en la ficha comercial del fabricante, nuestras guías y
        comparativas evalúan los factores que realmente determinan la fiabilidad y rapidez de un disco externo en uso
        real:
      </p>
      <ul>
        <li>
          <strong>Velocidad sostenida frente a pico de caché SLC:</strong> analizamos cómo rinde un SSD externo tras
          escribir archivos de 50 GB a 200 GB continuos, donde muchos discos QLC sufren caídas bruscas de escritura y
          estrangulamiento térmico (<em>thermal throttling</em>).
        </li>
        <li>
          <strong>Arquitectura interna NAND y magnética:</strong> distinguimos memoria flash <strong>TLC frente a QLC</strong>{" "}
          en SSD portátiles y grabación magnética <strong>CMR frente a SMR</strong> en discos duros HDD de 2,5&quot; y
          3,5&quot; (factor crítico para servidores NAS y copias pesadas).
        </li>
        <li>
          <strong>Compatibilidad real de interfaces y cables:</strong> verificamos el comportamiento real de puertos USB
          3.2 Gen 1 (5 Gbps), Gen 2 (10 Gbps), Gen 2x2 (20 Gbps — indicando expresamente su limitación a 10 Gbps en Mac
          Apple Silicon) y USB4 / Thunderbolt 4 (40 Gbps).
        </li>
        <li>
          <strong>Seguridad de datos y prevención de pérdidas:</strong> priorizamos la integridad de tus archivos,
          detallando sistemas de archivos (exFAT, NTFS, APFS, FAT32), cifrado hardware AES-256, salud S.M.A.R.T. y la
          regla de respaldo 3-2-1.
        </li>
      </ul>

      <h2>Independencia Editorial y Transparencia de Afiliados</h2>
      <p>
        {SITE_NAME} se financia mediante publicidad contextual (Google AdSense) y enlaces de afiliado del Programa de
        Afiliados de Amazon (Amazon España y Amazon Estados Unidos). Los enlaces de afiliado nunca encarecen el producto
        para el usuario ni condicionan nuestras advertencias técnicas cuando una unidad presenta limitaciones térmicas,
        cables deficientes o tecnología SMR poco apta para cierto uso.
      </p>
    </SimplePage>
  );
}
