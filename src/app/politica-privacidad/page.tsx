import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Cómo tratamos los datos personales, cookies y consultas en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/politica-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <SimplePage title="Política de Privacidad" eyebrow="Protección de Datos" href="/politica-privacidad/">
      <h2>1. Responsable del Tratamiento</h2>
      <p>
        El responsable del tratamiento de los datos recopilados en <strong>{SITE_NAME}</strong> ({SITE_URL}) es{" "}
        <strong>{LEGAL_OWNER}</strong>, domiciliado en <strong>{LEGAL_LOCATION}</strong>, con correo electrónico{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>2. Datos Recopilados y Finalidad</h2>
      <ul>
        <li>
          <strong>Asesor Técnico IA (Chat Online):</strong> las consultas introducidas de forma voluntaria en el widget
          de chat se almacenan con un identificador anónimo de sesión para generar la respuesta técnica y mejorar la
          precisión del soporte. No introduzcas contraseñas, números de tarjeta ni datos personales sensibles en el chat.
        </li>
        <li>
          <strong>Contacto por correo electrónico:</strong> si escribes a {LEGAL_EMAIL}, tus datos se utilizan
          únicamente para responder a tu consulta.
        </li>
        <li>
          <strong>Publicidad y Analítica (Google AdSense):</strong> terceros proveedores, incluido Google, utilizan
          cookies para mostrar anuncios relevantes basados en visitas previas. Puedes gestionar la personalización de
          anuncios desde la configuración de tu cuenta de Google.
        </li>
      </ul>

      <h2>3. Derechos del Usuario</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación u oposición enviando una solicitud
        al correo <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> indicando el asunto &quot;Privacidad
        DiscoExterno.com&quot;.
      </p>
    </SimplePage>
  );
}
