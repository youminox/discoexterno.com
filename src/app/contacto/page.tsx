import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import OpenChatButton from "@/components/OpenChatButton";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Canales de contacto editorial, técnico y legal de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <SimplePage title="Contacto" eyebrow="Atención Editorial y Legal" href="/contacto/">
      <p>
        Si deseas proponer una corrección técnica, consultar sobre colaboraciones editoriales o ejercer derechos legales
        en <strong>{SITE_NAME}</strong>, puedes contactar directamente con el titular:
      </p>

      <ul>
        <li>
          <strong>Titular:</strong> {LEGAL_OWNER}
        </li>
        <li>
          <strong>Domicilio:</strong> {LEGAL_LOCATION}
        </li>
        <li>
          <strong>Correo electrónico:</strong> <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>
        </li>
      </ul>

      <h2>¿Necesitas ayuda rápida para elegir un SSD o disco duro externo?</h2>
      <p>
        Para dudas inmediatas sobre capacidades, compatibilidad con PS5, PS4, Mac, Windows o iPhone Pro, o solución de
        errores de formato, puedes utilizar gratuitamente nuestro Asesor Técnico IA disponible las 24 horas:
      </p>

      <div className="not-prose mt-5">
        <OpenChatButton label="Abrir Asesor Técnico IA →" className="btn btn-primary" />
      </div>
    </SimplePage>
  );
}
