import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso",
  description: `Condiciones generales de acceso y uso de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <SimplePage title="Términos y Condiciones de Uso" eyebrow="Condiciones Generales" href="/terminos-y-condiciones/">
      <p>
        El acceso y uso de <strong>{SITE_NAME}</strong> ({SITE_URL}), propiedad de <strong>{LEGAL_OWNER}</strong>,
        domiciliado en <strong>{LEGAL_LOCATION}</strong> (email: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>),
        implica la aceptación de las presentes condiciones.
      </p>

      <h2>1. Uso Responsable de Guías Técnicas</h2>
      <p>
        Las instrucciones sobre inicialización de unidades, cambio de sistemas de archivos (exFAT, NTFS, APFS, FAT32),
        uso de comandos de sistema (<code>diskpart</code>, <code>chkdsk</code>, Utilidad de Discos) y recuperación de
        particiones se ofrecen con fines educativos. El usuario asume la responsabilidad de verificar la letra o
        identificador de disco correcto y respaldar su información antes de aplicar cambios destructivos.
      </p>

      <h2>2. Exactitud de Precios y Especificaciones</h2>
      <p>
        Los fabricantes pueden actualizar firmwares, componentes internos o precios en Amazon sin previo aviso. Comprueba
        siempre las especificaciones y el precio vigente directamente en la página del producto antes de completar una
        compra.
      </p>

      <h2>3. Modificaciones</h2>
      <p>
        El titular se reserva el derecho de actualizar los contenidos, guías y estos términos para mantener la precisión
        técnica y el cumplimiento normativo.
      </p>
    </SimplePage>
  );
}
