import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: `Información legal, titularidad y condiciones de uso de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage title="Aviso Legal" eyebrow="Información del Titular" href="/aviso-legal/">
      <h2>1. Titularidad del Sitio Web</h2>
      <p>
        En cumplimiento de las obligaciones de transparencia e información general, se informa que el sitio web{" "}
        <strong>{SITE_URL}</strong> ({SITE_NAME}) pertenece a <strong>{LEGAL_OWNER}</strong>, con domicilio en{" "}
        <strong>{LEGAL_LOCATION}</strong> y correo electrónico de contacto{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>2. Objeto y Naturaleza de los Contenidos</h2>
      <p>
        {SITE_NAME} ofrece artículos informativos, guías de configuración, diagnóstico de almacenamiento y comparativas
        de productos de tecnología y almacenamiento externo. La información publicada tiene carácter divulgativo y
        técnico orientativo. Antes de formatear, reparticionar o ejecutar comandos sobre discos que contengan datos
        valiosos, el usuario es responsable de mantener copias de seguridad previas.
      </p>

      <h2>3. Propiedad Intelectual y Marcas</h2>
      <p>
        Los textos, tablas comparativas, herramientas interactivas, diseño gráfico y código fuente de {SITE_NAME} están
        protegidos por derechos de autor. Todas las marcas comerciales mencionadas (Samsung, Western Digital, Seagate,
        SanDisk, Crucial, Kingston, Toshiba, LaCie, Synology, QNAP, Sony PlayStation, Microsoft Xbox, Apple Mac/iPhone)
        pertenecen a sus respectivos titulares y se citan exclusivamente con fines descriptivos y comparativos.
      </p>

      <h2>4. Enlaces Externos y Afiliación</h2>
      <p>
        Este sitio incluye enlaces hacia tiendas de terceros como Amazon.es y Amazon.com. El titular no controla la
        disponibilidad, precios finales ni condiciones de envío de los comercios externos.
      </p>
    </SimplePage>
  );
}
