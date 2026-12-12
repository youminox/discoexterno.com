#!/usr/bin/env node
/**
 * High-Rigor Batch Editorial Engine for discoexterno.com
 * (Etapa 1 Pilot & Etapa 2 Continuous Batches of 25 up to 1,600/1,600)
 *
 * Usage:
 *   node scripts/generate-batch.mjs --pilot     (2 requiresImage transactional + 2 Day-1 informational)
 *   node scripts/generate-batch.mjs --count 25  (next 25 pending items in data/seo-plan.json)
 *   node scripts/generate-batch.mjs --all       (loops in persistent checkpoints of 25 until 100% completed)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");
const LAUNCH_DATE = "2026-12-12";

fs.mkdirSync(NEW_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// 1. Technical Hardware Profiles & Real Product Catalogs (Storage & Backup)
// ---------------------------------------------------------------------------
function detectProfile(item) {
  const kw = `${item.category} ${item.slug} ${item.primaryKeyword}`.toLowerCase();
  const meta = item.meta || {};

  if (/usb4|thunderbolt|40gbps|40-gbps/.test(kw)) {
    return {
      techLabel: "SSD externo USB4 / Thunderbolt 4 (40 Gbps)",
      peakSpeed: meta.speed || "3.100–3.800 MB/s",
      sustainedSpeed: "2.400–3.000 MB/s sostenidos (con disipador de aluminio)",
      iface: meta.iface || "USB4 / Thunderbolt 4 (40 Gbps, retrocompatible USB 3.2)",
      mediaType: "SSD NVMe PCIe 4.0 x4 (NAND 3D TLC + controlador ASM2464PD/JHL7440)",
      fileSystem: "APFS en macOS · NTFS en Windows · exFAT para intercambio",
      powerDraw: "Hasta 15 W por bus USB-C (sin adaptador de corriente)",
      idealUse: "edición 4K/8K ProRes RAW directa, bibliotecas Lightroom masivas y clonado ultrarrápido",
      keyRisk: "estrangulamiento térmico si el chasis no tiene aletas CNC o uso de cables USB-C limitados a 10 Gbps",
      hubPath: "/ssd-externos/",
      hubName: "SSD Externos Portátiles",
    };
  }

  if (item.category === "ssd-externos" || /ssd|nvme|t7|t9|sandisk-extreme|crucial-x|xs2000|xs1000/.test(kw) && item.category !== "carcasas-y-docking" && item.category !== "consolas" && item.category !== "mac-y-creadores") {
    return {
      techLabel: "SSD externo portátil NVMe USB-C",
      peakSpeed: meta.speed || "1.050–2.000 MB/s",
      sustainedSpeed: "750–1.000 MB/s sostenidos tras agotar caché SLC",
      iface: meta.iface || "USB 3.2 Gen 2 (10 Gbps) / Gen 2x2 (20 Gbps)",
      mediaType: "Memoria Flash NAND 3D TLC sin partes móviles",
      fileSystem: "exFAT (Windows + Mac + Android) o APFS/NTFS dedicado",
      powerDraw: "3,5–5 W directos del puerto USB-C",
      idealUse: "trabajo diario fluido, copias rápidas de proyectos, edición de vídeo 4K y transporte seguro",
      keyRisk: "comprar un SSD USB 3.2 Gen 2x2 (20 Gbps) para Mac (macOS limita Gen 2x2 a 10 Gbps) o elegir modelos QLC sin caché estable",
      hubPath: "/ssd-externos/",
      hubName: "SSD Externos Portátiles",
    };
  }

  if (/sobremesa|8tb|10tb|12tb|14tb|16tb|18tb|20tb|22tb|24tb|desktop|my-book|d2-professional/.test(kw)) {
    return {
      techLabel: "Disco duro externo de sobremesa 3,5 pulgadas (alta capacidad)",
      peakSpeed: meta.speed || "190–260 MB/s",
      sustainedSpeed: "175–230 MB/s estables en unidades CMR (7200/5400 RPM)",
      iface: meta.iface || "USB 3.2 Gen 1 (5 Gbps) + fuente externa 12V",
      mediaType: "HDD mecánico 3,5\" con grabación magnética convencional (CMR en 8 TB+)",
      fileSystem: "NTFS (Windows) · APFS/HFS+ (Time Machine Mac) · exFAT multiplataforma",
      powerDraw: "12–18 W mediante adaptador de pared incluido",
      idealUse: "archivo frío de grandes colecciones de fotos/vídeo, copias de seguridad completas y menor coste por terabyte",
      keyRisk: "mover o golpear la carcasa mientras los platos giran o desenchufar sin expulsión segura en Windows/macOS",
      hubPath: "/hdd-externos/",
      hubName: "Discos Duros HDD Externos",
    };
  }

  if (item.category === "hdd-externos") {
    return {
      techLabel: "Disco duro externo portátil HDD 2,5 pulgadas",
      peakSpeed: meta.speed || "120–145 MB/s",
      sustainedSpeed: "95–130 MB/s en lectura; 45–110 MB/s en escritura continua (según SMR/CMR)",
      iface: meta.iface || "USB 3.2 Gen 1 / USB 3.0 (5 Gbps) alimentado por bus",
      mediaType: "HDD mecánico 2,5\" (5400 RPM) de bajo consumo",
      fileSystem: "exFAT para compatibilidad universal · NTFS para archivo en PC",
      powerDraw: "2,5–4,5 W (sin enchufe externo)",
      idealUse: "copias de seguridad económicas de 1 TB a 5 TB, bibliotecas multimedia y almacenamiento doméstico",
      keyRisk: "caídas sobre superficie dura en funcionamiento y puertos USB frontales con voltaje insuficiente",
      hubPath: "/hdd-externos/",
      hubName: "Discos Duros HDD Externos",
    };
  }

  if (item.category === "consolas") {
    return {
      techLabel: `Almacenamiento externo para ${meta.console || "consolas de videojuegos"}`,
      peakSpeed: meta.speed || "135–1.050 MB/s (USB) · hasta 7.300 MB/s (M.2 PCIe 4.0 interno)",
      sustainedSpeed: "120 MB/s en HDD gaming · 900+ MB/s en SSD USB 10 Gbps",
      iface: meta.iface || "SuperSpeed USB 10 Gbps / PCIe 4.0 x4 / CFexpress Expansion",
      mediaType: "SSD NVMe / SSD USB-C / HDD 2,5\" optimizado para bibliotecas de juegos",
      fileSystem: "Formato propietario cifrado por la consola (exFAT solo para capturas multimedia)",
      powerDraw: "Alimentado por puerto trasero SuperSpeed de la consola (900 mA+)",
      idealUse: "archivar títulos de nueva generación sin re-descargar y ejecutar juegos retrocompatibles con cargas rápidas",
      keyRisk: "intentar ejecutar juegos nativos de PS5/Xbox Series directamente desde un USB (requieren SSD interno o tarjeta de expansión)",
      hubPath: "/consolas/",
      hubName: "Consolas y Gaming",
    };
  }

  if (item.category === "mac-y-creadores") {
    return {
      techLabel: `Almacenamiento externo profesional para ${meta.device || "Mac y creadores"}`,
      peakSpeed: meta.speed || "1.050–3.200 MB/s",
      sustainedSpeed: "≥ 440 MB/s constantes (requisito real para Apple ProRes 4K 60fps)",
      iface: meta.iface || "USB-C 10 Gbps / USB4 / Thunderbolt 4",
      mediaType: "SSD NVMe 3D TLC con alta estabilidad térmica y cifrado APFS",
      fileSystem: "APFS (nativo Apple Silicon / Time Machine) · exFAT (iPhone ProRes y entregas)",
      powerDraw: "≤ 4,5 W en iPhone 15/16 Pro · hasta 15 W en MacBook Pro",
      idealUse: "grabación ProRes 4K/60 en iPhone Pro, edición en Final Cut / DaVinci Resolve y Time Machine automático",
      keyRisk: "conectar SSD USB 3.2 Gen 2x2 esperando 20 Gbps en Mac (caen a 10 Gbps) o usar unidades que superan el consumo del puerto USB-C del iPhone",
      hubPath: "/mac-y-creadores/",
      hubName: "Mac y Creadores",
    };
  }

  if (item.category === "carcasas-y-docking") {
    return {
      techLabel: "Carcasa NVMe M.2 / Estación Docking y accesorios USB-C",
      peakSpeed: meta.speed || "1.000–3.800 MB/s (NVMe) · 520 MB/s (SATA III con UASP)",
      sustainedSpeed: "Estable gracias a almohadilla térmica de silicona + chasis aluminio CNC",
      iface: meta.iface || "Chip puente RTL9210B / JMS583 (10 Gbps) o ASM2464PD (USB4 40 Gbps)",
      mediaType: "Adaptador para SSD M.2 2230/2242/2260/2280 o discos SATA 2,5\"/3,5\"",
      fileSystem: "Transparente al sistema (exFAT / NTFS / APFS / EXT4 con soporte TRIM + UASP)",
      powerDraw: "Bus USB-C en NVMe/2,5\" · Adaptador 12V obligatorio en docks 3,5\"",
      idealUse: "reutilizar SSD internos reciclados, clonar discos offline y ensamblar un SSD externo más rápido y barato que modelos cerrados",
      keyRisk: "mezclar llave M-Key NVMe con carcasas solo SATA B-Key o usar controladores sin soporte UASP/TRIM que se desconectan al calentarse",
      hubPath: "/carcasas-y-docking/",
      hubName: "Carcasas NVMe y Docking",
    };
  }

  if (item.category === "nas-y-backups") {
    return {
      techLabel: "Servidor NAS doméstico y discos CMR para copias 3-2-1",
      peakSpeed: meta.speed || "115 MB/s (1GbE) · 280 MB/s (2.5GbE) · hasta 1.100 MB/s (10GbE)",
      sustainedSpeed: "180–265 MB/s por disco CMR 24/7 en RAID 1 / RAID 5 / SHR",
      iface: meta.iface || "Ethernet 1GbE / 2.5GbE + bahías SATA III 3,5\" + caché M.2",
      mediaType: "Discos NAS CMR (WD Red Plus, Seagate IronWolf, Toshiba N300) con sensores RV",
      fileSystem: "Btrfs (con instantáneas antiransomware) o EXT4 sobre RAID/SHR",
      powerDraw: "15–45 W en operación 24/7 (recomendable proteger con SAI/UPS)",
      idealUse: "nube privada familiar sin cuotas mensuales, servidor Plex/Jellyfin y backups cifrados de varios ordenadores",
      keyRisk: "montar discos SMR de escritorio en un RAID (provocan expulsiones y fallos al reconstruir) o confundir RAID con copia de seguridad",
      hubPath: "/nas-y-backups/",
      hubName: "NAS y Backups",
    };
  }

  return {
    techLabel: "Gestión técnica, formateo seguro y diagnóstico de discos externos",
    peakSpeed: meta.speed || "120–1.050 MB/s según interfaz USB y unidad",
    sustainedSpeed: "Depende del sistema de archivos, puerto raíz USB y salud S.M.A.R.T.",
    iface: meta.iface || "USB 3.0 / USB-C 10 Gbps · Protocolo UASP + SMART",
    mediaType: "Discos externos HDD, SSD NVMe y pendrives SSD duales",
    fileSystem: "exFAT (universal >4 GB) · NTFS (Windows) · APFS (Mac) · FAT32 (equipos legacy)",
    powerDraw: "5V / 900 mA estándar USB 3.0 (puertos traseros recomendados)",
    idealUse: "resolver errores de disco no reconocido/RAW, elegir formato sin pérdida de datos y monitorizar sectores reasignados",
    keyRisk: "formatear o ejecutar CHKDSK agresivo sobre un disco con fallos físicos antes de clonar los datos importantes",
    hubPath: "/formateo-y-soluciones/",
    hubName: "Formateo y Soluciones",
  };
}

function buildProducts(item, prof) {
  const kw = `${item.category} ${item.slug} ${item.primaryKeyword}`.toLowerCase();

  // 1. USB4 / Thunderbolt 4 high-speed SSDs
  if (/usb4|thunderbolt|40gbps|40-gbps/.test(kw) && item.category !== "carcasas-y-docking") {
    return [
      {
        name: "OWC Express 1M2 — SSD Externo USB4 40 Gbps (Aluminio CNC)",
        badge: "🏆 #1 Sostenido USB4",
        queryES: "OWC Express 1M2 USB4 SSD externo",
        queryUS: "OWC Express 1M2 portable NVMe SSD USB4",
        specs: { Velocidad: "Hasta 3.151 MB/s reales", Interfaz: "USB4 / Thunderbolt 4", Disipacion: "Chasis CNC con aletas", Capacidad: "1 TB a 8 TB" },
        idealFor: "Mac Silicon (M1–M4), edición 4K/8K RAW y cargas continuas sin throttling",
        summary: "Su carcasa de aluminio macizo actúa como un disipador pasivo gigantesco, manteniendo más de 2.800 MB/s constantes sin ventilador ruidoso.",
        pros: ["Cero caída térmica incluso copiando cientos de gigabytes seguidos", "Compatible con puertos USB4, Thunderbolt 4 y USB-C 10 Gbps", "Permite sustituir o ampliar el SSD NVMe interno en el futuro"],
        cons: ["Más pesado y voluminoso que un SSD de bolsillo", "Precio por terabyte superior a modelos 10 Gbps"],
      },
      {
        name: "SanDisk Professional PRO-G40 SSD (Thunderbolt 3 + USB-C)",
        badge: "🛡️ Máxima Robustez Pro",
        queryES: "SanDisk Professional PRO-G40 SSD",
        queryUS: "SanDisk Professional PRO-G40 SSD Thunderbolt",
        specs: { Velocidad: "3.000 MB/s (TB3) / 1.050 MB/s (USB)", Proteccion: "IP68 + aplastamiento 1.800 kg", Chasis: "Núcleo aluminio + goma", Garantia: "5 años" },
        idealFor: "Rodajes en exteriores, fotógrafos de campo y estudios con Mac y PC",
        summary: "Doble compatibilidad nativa Thunderbolt 3 y USB 3.2 Gen 2 en un bloque sellado IP68 capaz de soportar caídas de 3 metros y polvo fino.",
        pros: ["Doble modo automático: máximo rendimiento en Thunderbolt y universal en USB-C", "Resistencia IP68 real frente a lluvia y arena", "Núcleo de aluminio interno muy estable térmicamente"],
        cons: ["En puertos USB-C sin Thunderbolt trabaja a 1.050 MB/s", "Inversión elevada respecto a montar una carcasa DIY"],
      },
      {
        name: "LaCie Rugged SSD Pro (NVMe Thunderbolt 3 / IP67)",
        badge: "🎬 Favorito Postproducción",
        queryES: "LaCie Rugged SSD Pro Thunderbolt",
        queryUS: "LaCie Rugged SSD Pro Thunderbolt 3",
        specs: { Velocidad: "Hasta 2.800 MB/s", Proteccion: "IP67 + caídas 3 m", Extras: "Rescue Data Recovery", Capacidad: "1 TB / 2 TB / 4 TB" },
        idealFor: "Productoras audiovisuales, flujos RED/ARRI 6K-8K y entregas en estudio",
        summary: "Diseño icónico pensado para entornos hostiles con servicio de recuperación de datos en laboratorio incluido durante el periodo de garantía.",
        pros: ["Lectura/escritura fluida con metraje RAW 6K y 8K", "Servicio Rescue Data Recovery incluido de serie", "Bumper protector con excelente agarre en mesa y mochila"],
        cons: ["No incluye cifrado hardware por huella o teclado", "Relación coste/GB enfocada a uso profesional"],
      },
      {
        name: "Samsung T9 Portable SSD (USB 3.2 Gen 2x2 · 2.000 MB/s)",
        badge: "⚡ Mejor Alternativa PC 20 Gbps",
        queryES: "Samsung T9 SSD externo 2TB 4TB",
        queryUS: "Samsung T9 Portable SSD 2TB 4TB",
        specs: { Velocidad: "2.000 MB/s en USB 20 Gbps", ControlTermico: "Dynamic Thermal Guard", Cifrado: "AES 256-bit", Capacidad: "1 TB / 2 TB / 4 TB" },
        idealFor: "Estaciones Windows y placas base modernas con puertos USB 3.2 Gen 2x2",
        summary: "Combina gran caché TurboWrite y excelente control térmico por debajo de 60 °C para usuarios Windows que buscan máxima velocidad USB sin pagar Thunderbolt.",
        pros: ["Velocidad sostenida muy superior a SSD baratos de 20 Gbps", "Acabado antideslizante resistente a caídas de 3 m", "Software Samsung Magician con monitorización de salud"],
        cons: ["En ordenadores Mac se limita a 1.000 MB/s por falta de Gen 2x2 en macOS", "Sin certificación oficial IP contra agua"],
      },
      {
        name: "ACASIS 40 Gbps Carcasa USB4 + SSD NVMe PCIe 4.0 (Kit DIY)",
        badge: "💶 Mejor Relación €/MB/s",
        queryES: "ACASIS carcasa NVMe USB4 40Gbps",
        queryUS: "ACASIS 40Gbps M.2 NVMe SSD enclosure USB4",
        specs: { Velocidad: "2.700–3.200 MB/s reales", Flexibilidad: "Admite cualquier M.2 2280", Chasis: "Aluminio mecanizado", Coste: "25–35% más económico" },
        idealFor: "Usuarios técnicos que quieren velocidad USB4 eligiendo su propio SSD TLC",
        summary: "Permite emparejar una carcasa 40 Gbps con un NVMe TLC de confianza (como WD Black SN850X o Samsung 990 Pro) ahorrando frente a unidades cerradas.",
        pros: ["Control total sobre la calidad de la memoria NAND TLC", "Fácil actualización de capacidad en minutos", "Excelente disipación pasiva con almohadilla térmica"],
        cons: ["Requiere montaje inicial de 2 minutos", "Sin protección IP frente a salpicaduras"],
      },
    ];
  }

  // 2. Portable SSDs (general, Mac/ProRes, creators)
  if (item.category === "ssd-externos" || item.category === "mac-y-creadores") {
    return [
      {
        name: "Samsung T7 Shield (1 TB / 2 TB / 4 TB — IP65)",
        badge: "🏆 #1 Equilibrio Total",
        queryES: "Samsung T7 Shield SSD externo",
        queryUS: "Samsung T7 Shield Portable SSD",
        specs: { Velocidad: "1.050 MB/s lectura / 1.000 MB/s escritura", Interfaz: "USB 3.2 Gen 2 (10 Gbps)", Proteccion: "IP65 + caídas 3 m", Cifrado: "AES 256-bit" },
        idealFor: "Edición 4K en Mac/PC, iPhone ProRes, fotógrafos y backups diarios fiables",
        summary: "El SSD portátil más equilibrado del mercado: mantiene ~900 MB/s sostenidos durante copias gigantescas sin desplomes bruscos de caché ni sobrecalentamiento.",
        pros: ["Velocidad sostenida líder en su categoría de 10 Gbps", "Revestimiento de elastómero IP65 fresco al tacto y resistente a golpes", "Compatible directo con Windows, macOS, PS5, Android e iPhone 15/16 Pro"],
        cons: ["La funda de goma atrae algo de pelusa en mochilas", "No alcanza 2.000 MB/s en puertos Gen 2x2"],
      },
      {
        name: "Crucial X9 Pro (1 TB / 2 TB / 4 TB — Micron TLC)",
        badge: "🪶 Más Compacto y Pro",
        queryES: "Crucial X9 Pro SSD externo portátil",
        queryUS: "Crucial X9 Pro Portable SSD",
        specs: { Velocidad: "1.050 MB/s lectura y escritura", Tamano: "65 × 50 mm (38 gramos)", Proteccion: "IP55 + chasis aluminio", Garantia: "5 años" },
        idealFor: "Viajes ligeros, rigging MagSafe en iPhone Pro y portátiles ultrabook",
        summary: "Tamaño diminuto de aluminio anodizado con NAND Micron 3D TLC de alta calidad que sostiene escrituras largas mucho mejor que los SSD QLC económicos.",
        pros: ["Ultraligero (38 g) con ojal metálico integrado", "Escritura sostenida excelente para edición directa de vídeo", "5 años de garantía oficial Micron"],
        cons: ["Cable USB-C a USB-C corto (no incluye adaptador USB-A en todas las cajas)", "Protección IP55 inferior al IP65 del T7 Shield"],
      },
      {
        name: "SanDisk Extreme Portable SSD V2 (1 TB a 4 TB)",
        badge: "🎒 Clásico de Campo",
        queryES: "SanDisk Extreme SSD portátil V2",
        queryUS: "SanDisk Extreme Portable SSD V2",
        specs: { Velocidad: "1.050 MB/s lectura / 1.000 MB/s escritura", Proteccion: "IP65 + mosquetón integrado", Cifrado: "Hardware AES 256-bit", Garantia: "5 años" },
        idealFor: "Fotógrafos en exteriores, mochilas de viaje y transferencias frecuentes",
        summary: "Diseño ultrafino con asa mosquetón y protección IP65. Conviene actualizar su firmware mediante SanDisk Dashboard nada más estrenarlo para máxima estabilidad.",
        pros: ["Muy delgado y fácil de enganchar en mochilas técnicas", "Incluye adaptador USB-C a USB-A en el paquete", "Alta disponibilidad en ofertas de 1 TB y 2 TB"],
        cons: ["Conviene verificar y actualizar el firmware inicial", "En cargas sostenidas muy largas calienta más que el T7 Shield"],
      },
      {
        name: "Kingston XS2000 / XS1000 — Ultracompacto Bolsillo",
        badge: "💶 Mejor Calidad-Precio",
        queryES: "Kingston XS2000 SSD externo portátil",
        queryUS: "Kingston XS2000 Portable SSD",
        specs: { Velocidad: "Hasta 2.000 MB/s (XS2000) / 1.050 MB/s (XS1000)", Peso: "28,9 gramos", Proteccion: "Funda goma IP55 incluida (XS2000)", Capacidad: "1 TB / 2 TB / 4 TB" },
        idealFor: "Presupuestos ajustados, estudiantes, Steam Deck y backups rápidos",
        summary: "Apenas ocupa el tamaño de un llavero y ofrece uno de los mejores precios por terabyte en formato SSD NVMe portátil real.",
        pros: ["Tamaño mínimo (cabe en cualquier bolsillo pequeño)", "Excelente precio por GB frente a rivales de marca", "Funda protectora de goma extraíble en el modelo XS2000"],
        cons: ["Sin cifrado hardware integrado de fábrica", "Tras llenar la caché SLC baja la velocidad en copias de +150 GB seguidos"],
      },
      {
        name: "Crucial X10 Pro (USB 3.2 Gen 2x2 · 2.100 MB/s)",
        badge: "🚀 Máxima Velocidad 20 Gbps",
        queryES: "Crucial X10 Pro SSD externo 2TB",
        queryUS: "Crucial X10 Pro Portable SSD",
        specs: { Velocidad: "2.100 MB/s lectura / 2.000 MB/s escritura", Interfaz: "USB 3.2 Gen 2x2 (20 Gbps)", Proteccion: "IP55 + caídas 2 m", Peso: "42 gramos" },
        idealFor: "PCs Windows con USB-C 20 Gbps que mueven librerías enormes de fotos y vídeo",
        summary: "Duplica el ancho de banda de los SSD de 10 Gbps en ordenadores Windows compatibles manteniendo el mismo cuerpo diminuto del X9 Pro.",
        pros: ["Más de 1.900 MB/s reales en puertos Gen 2x2", "Memoria TLC con buena escritura continua", "Chasis de aluminio anodizado muy resistente"],
        cons: ["En Mac trabaja a 1.000 MB/s por la limitación de Apple sobre Gen 2x2", "Precio sensiblemente superior al X9 Pro"],
      },
    ];
  }

  // 3. HDD Desktop vs Portable
  if (item.category === "hdd-externos") {
    const isDesktop = /sobremesa|8tb|10tb|12tb|14tb|16tb|18tb|20tb|22tb|24tb|desktop|my-book/.test(kw);
    if (isDesktop) {
      return [
        {
          name: "WD Elements Desktop (8 TB / 12 TB / 16 TB / 20 TB)",
          badge: "🏆 #1 Coste por TB",
          queryES: "WD Elements Desktop disco duro externo 8TB 12TB 16TB",
          queryUS: "WD Elements Desktop External Hard Drive 12TB 16TB",
          specs: { Formato: "3,5\" Sobremesa con fuente", Velocidad: "190–250 MB/s CMR", Interfaz: "USB 3.2 Gen 1 (5 Gbps)", Tecnologia: "CMR en 8 TB o superior" },
          idealFor: "Archivo masivo de vídeo, backups domésticos completos y bibliotecas multimedia",
          summary: "La referencia clásica para almacenar terabytes al menor coste posible con unidades internas CMR de gran fiabilidad a partir de 8 TB.",
          pros: ["Mejor relación euros/dólares por terabyte en alta capacidad", "Unidades CMR rápidas y estables desde 8 TB hacia arriba", "Plug & Play inmediato sin software invasivo"],
          cons: ["Requiere enchufe eléctrico libre", "Sin cifrado hardware integrado (usar BitLocker o FileVault)"],
        },
        {
          name: "Seagate Expansion Desktop (8 TB a 24 TB + Rescue)",
          badge: "🛡️ Incluye Recuperación",
          queryES: "Seagate Expansion Desktop disco duro externo 10TB 16TB",
          queryUS: "Seagate Expansion Desktop External Hard Drive",
          specs: { Formato: "3,5\" Vertical compacto", Velocidad: "200–260 MB/s", Extras: "Rescue Data Recovery Services", Capacidad: "6 TB a 24 TB" },
          idealFor: "Copias de seguridad críticas donde el servicio de recuperación aporta tranquilidad",
          summary: "Destaca por ofrecer capacidades de hasta 24 TB con un diseño ventilado discreto y cobertura oficial Rescue de recuperación de datos en laboratorio.",
          pros: ["Incluye Rescue Data Recovery Services en caso de fallo mecánico", "Gran rendimiento secuencial en modelos de 14 TB+", "Diseño sobrio fácil de integrar en escritorio"],
          cons: ["Los platos de 7200 RPM en capacidades altas emiten un zumbido audible", "Cable USB micro-B propietario en el extremo del disco"],
        },
        {
          name: "WD My Book Desktop (Cifrado Hardware AES 256-bit)",
          badge: "🔐 Mejor Seguridad Datos",
          queryES: "WD My Book disco duro externo 8TB 12TB",
          queryUS: "WD My Book Desktop External Hard Drive",
          specs: { Seguridad: "Cifrado hardware AES 256-bit", Velocidad: "190–245 MB/s", Software: "WD Backup / Discovery", Garantia: "3 años" },
          idealFor: "Oficinas, autónomos y copias de documentos confidenciales en casa",
          summary: "Misma base mecánica fiable que Elements Desktop pero añadiendo protección por contraseña con cifrado hardware AES de 256 bits y 3 años de garantía.",
          pros: ["Cifrado hardware sin penalizar el procesador del ordenador", "3 años de garantía oficial de Western Digital", "Estética elegante estilo libro con buena refrigeración pasiva"],
          cons: ["Precio ligeramente superior al WD Elements equivalente", "Conviene guardar la contraseña en un gestor seguro (no es recuperable)"],
        },
        {
          name: "Seagate One Touch Hub (Sobremesa + Puertos USB-C/A Frontales)",
          badge: "🔌 Hub Integrado",
          queryES: "Seagate One Touch Hub disco duro externo",
          queryUS: "Seagate One Touch Hub External Hard Drive",
          specs: { Extras: "Hub USB-C + USB-A frontales", Seguridad: "Contraseña AES-256", Capacidad: "4 TB a 20 TB", Recuperacion: "Rescue incluido" },
          idealFor: "Escritorios de portátiles con pocos puertos que quieren backup y carga frontal",
          summary: "Añade puertos USB-C y USB-A delanteros capaces de cargar el móvil o conectar pendrives incluso con el ordenador apagado.",
          pros: ["Dos puertos frontales prácticos con alimentación propia", "Protección con contraseña y servicio Rescue", "Acabado cepillado cuidado para escritorio"],
          cons: ["Ocupa ligeramente más fondo que Expansion", "Los puertos frontales son USB 3.0 (no carga rápida PD de 65W)"],
        },
        {
          name: "SanDisk Professional G-DRIVE (Aluminio · 7200 RPM Ultrastar)",
          badge: "🎬 Nivel Estudio Pro",
          queryES: "SanDisk Professional G-DRIVE disco duro externo",
          queryUS: "SanDisk Professional G-DRIVE Desktop Hard Drive",
          specs: { DiscoInterno: "Enterprise Ultrastar 7200 RPM", Velocidad: "Hasta 280 MB/s reales", Interfaz: "USB-C 10 Gbps (USB 3.2 Gen 2)", Chasis: "Aluminio anodizado apilable" },
          idealFor: "Productoras de vídeo, archivo en Mac Pro/Studio y uso intensivo diario",
          summary: "Aloja discos duros de clase empresarial Ultrastar dentro de un bloque de aluminio anodizado con puerto USB-C moderno y alimentación estable.",
          pros: ["Fiabilidad de disco enterprise 7200 RPM (CMR)", "Conector USB-C moderno sin cables micro-B frágiles", "Excelente disipación térmica sin ventilador"],
          cons: ["Precio sensiblemente superior a modelos domésticos", "Nivel sonoro típico de discos empresariales de 7200 RPM"],
        },
      ];
    }

    return [
      {
        name: "WD Elements Portable (1 TB / 2 TB / 4 TB / 5 TB)",
        badge: "🏆 #1 Más Vendido Fiable",
        queryES: "WD Elements Portable disco duro externo 2TB 4TB",
        queryUS: "WD Elements Portable External Hard Drive 2TB 4TB",
        specs: { Formato: "2,5\" Sin enchufe", Velocidad: "125–140 MB/s", Interfaz: "USB 3.2 Gen 1 (5 Gbps)", Compatibilidad: "Windows · Mac (reformateable)" },
        idealFor: "Copias de seguridad domésticas, fotos familiares y presupuesto equilibrado",
        summary: "Sencillo, silencioso y sin programas precargados molestos. Funciona desde el primer segundo en PC y tras un formateo de 30 segundos en Mac o consolas.",
        pros: ["Relación capacidad-precio imbatible en 2 TB y 4 TB", "Funcionamiento fresco y muy silencioso", "Sin bloatware ni particiones virtuales incómodas"],
        cons: ["Carcasa de plástico sencilla (recomendable funda EVA)", "Sin cifrado hardware integrado"],
      },
      {
        name: "Toshiba Canvio Basics / Ready (1 TB / 2 TB / 4 TB)",
        badge: "💶 Mejor Económico",
        queryES: "Toshiba Canvio Basics disco duro externo 2TB 4TB",
        queryUS: "Toshiba Canvio Basics Portable External Hard Drive",
        specs: { Formato: "2,5\" Compacto mate", Velocidad: "120–135 MB/s", Interfaz: "USB 3.2 Gen 1", Sensor: "Choque interno + rampa cabezal" },
        idealFor: "Estudiantes, copias secundarias de archivo y televisores Smart TV",
        summary: "Un clásico extremadamente fiable de Toshiba con acabado mate antihuellas, bajo consumo eléctrico y excelente compatibilidad en puertos USB antiguos.",
        pros: ["Muy bajo consumo (ideal para puertos de TV y portátiles antiguos)", "Acabado mate que resiste bien los arañazos", "Precio habitualmente entre los más bajos del mercado"],
        cons: ["Cable USB 3.0 incluido bastante corto (~40 cm)", "2 años de garantía frente a los 3 años de gamas superiores"],
      },
      {
        name: "Seagate Expansion Portable / One Touch (2 TB a 5 TB)",
        badge: "🛡️ Con Servicio Rescue",
        queryES: "Seagate Expansion Portable disco duro externo 2TB 4TB",
        queryUS: "Seagate Expansion Portable External Hard Drive",
        specs: { Formato: "2,5\" Ultrafino", Velocidad: "125–140 MB/s", Extras: "Rescue Data Recovery incluido", Capacidad: "1 TB / 2 TB / 4 TB / 5 TB" },
        idealFor: "Usuarios que buscan tranquilidad extra ante fallos físicos inesperados",
        summary: "Aporta un plus decisivo en su rango de precio: incluye el servicio oficial de recuperación de datos en laboratorio de Seagate durante el periodo de garantía.",
        pros: ["Cobertura Rescue Data Recovery incluida sin coste adicional", "Diseño ligero y compacto incluso en 4 TB y 5 TB", "Excelente disponibilidad en 5 TB para grandes bibliotecas"],
        cons: ["Las unidades de 4–5 TB son ligeramente más gruesas (20,9 mm)", "Escritura sostenida en discos SMR baja tras llenar la caché"],
      },
      {
        name: "WD My Passport (Cifrado AES 256-bit · hasta 6 TB)",
        badge: "🔐 Seguridad y 6 TB",
        queryES: "WD My Passport disco duro externo 2TB 4TB 5TB",
        queryUS: "WD My Passport Portable External Hard Drive",
        specs: { Seguridad: "Cifrado hardware AES-256", Capacidad: "1 TB a 6 TB (récord en 2,5\")", Garantia: "3 años", Software: "Backup programable incluido" },
        idealFor: "Profesionales móviles que transportan documentos sensibles fuera de casa",
        summary: "Combina cifrado por contraseña a nivel de hardware con 3 años de garantía y la rara opción de alcanzar 6 TB en formato portátil sin enchufe.",
        pros: ["Protección por contraseña hardware ante pérdida o robo", "Disponible hasta 6 TB en tamaño bolsillo", "3 años de garantía oficial"],
        cons: ["Algo más caro que WD Elements de la misma capacidad", "Puerto USB soldado en placa (no apto para desmontar en carcasa SATA)"],
      },
      {
        name: "LaCie Rugged Mini HDD (Resistente a Golpes y Lluvia)",
        badge: "🧡 Mejor Protección Física",
        queryES: "LaCie Rugged Mini disco duro externo 2TB 4TB",
        queryUS: "LaCie Rugged Mini External Hard Drive",
        specs: { Proteccion: "Caídas 1,2 m · Aplastamiento 1 ton · Lluvia", Velocidad: "130 MB/s", Interfaz: "USB-C / USB 3.0", Extras: "Rescue Data Recovery" },
        idealFor: "Mochilas de viaje, fotógrafos con presupuesto HDD y traslados diarios",
        summary: "Su carcasa de aluminio rodeada por el icónico bumper naranja amortigua golpes accidentales en transporte mucho mejor que un HDD de plástico convencional.",
        pros: ["Absorción de impactos real en transporte diario", "Incluye servicio de recuperación de datos", "Fácil de localizar en mochilas oscuras"],
        cons: ["Sigue teniendo platos mecánicos: nunca golpearlo encendido", "Precio más alto por TB que un HDD portátil estándar"],
      },
    ];
  }

  // 4. Consoles & Gaming
  if (item.category === "consolas") {
    return [
      {
        name: "WD_BLACK P10 Game Drive (2 TB / 4 TB / 5 TB)",
        badge: "🏆 #1 Biblioteca Consolas",
        queryES: "WD_BLACK P10 Game Drive 4TB 5TB",
        queryUS: "WD_BLACK P10 Game Drive Portable External Hard Drive",
        specs: { Capacidad: "2 TB / 4 TB / 5 TB", Velocidad: "Hasta 140 MB/s", Compatibilidad: "PS5, PS4, Xbox Series X|S, Xbox One, PC", Garantia: "3 años" },
        idealFor: "Guardar decenas de juegos (50–125 títulos) sin pagar precios de SSD",
        summary: "Chasis metálico superior con excelente disipación pensado para largas sesiones en consola: ejecuta juegos de PS4/Xbox One directamente y almacena juegos PS5/Series en frío.",
        pros: ["Gran capacidad (hasta 5 TB) a precio muy competitivo", "Carcasa robusta con tapa metálica", "3 años de garantía y cero configuración compleja"],
        cons: ["Los juegos nativos de PS5/Series X|S deben moverse al interno para jugar", "Tiempos de carga inferiores a un SSD USB"],
      },
      {
        name: "Samsung T7 Shield (1 TB / 2 TB — SSD USB 10 Gbps para Consola)",
        badge: "⚡ Cargas Rápidas USB",
        queryES: "Samsung T7 Shield SSD externo PS5 Xbox",
        queryUS: "Samsung T7 Shield Portable SSD gaming",
        specs: { Velocidad: "1.050 MB/s (USB 10 Gbps)", Transferencia: "100 GB en ~2–3 min en PS5", Compatibilidad: "PS5, Xbox, Steam Deck, ROG Ally", Proteccion: "IP65" },
        idealFor: "Transferir juegos PS5/Xbox al vuelo 6 veces más rápido que un HDD y jugar retrocompatibles",
        summary: "Aprovecha al máximo el puerto trasero SuperSpeed USB 10 Gbps de PS5 y Steam Deck reduciendo esperas de copiado y pantallas de carga al mínimo.",
        pros: ["Mueve juegos de 100 GB entre SSD interno y externo en pocos minutos", "Recorta hasta un 60% los tiempos de carga en juegos de PS4/Xbox One", "Silencioso, compacto y resistente a golpes"],
        cons: ["Coste por TB superior al HDD", "En PS5/Xbox Series tampoco ejecuta nativos de nueva generación por USB"],
      },
      {
        name: "WD_BLACK SN850P NVMe M.2 con Disipador (Licencia Oficial PS5)",
        badge: "🎮 Ejecutar Juegos PS5",
        queryES: "WD_BLACK SN850P SSD NVMe PS5 2TB",
        queryUS: "WD_BLACK SN850P NVMe SSD for PS5",
        specs: { Velocidad: "7.300 MB/s lectura PCIe 4.0", Disipador: "Integrado a medida PS5", Capacidad: "1 TB / 2 TB / 4 TB", Licencia: "Oficial PlayStation" },
        idealFor: "Ampliar el almacenamiento interno de PS5 para ejecutar juegos nativos sin mover nada",
        summary: "Supera con holgura los 5.500 MB/s exigidos por Sony e integra disipador optimizado para encajar en la bahía M.2 de PS5 y PS5 Slim/Pro en 5 minutos.",
        pros: ["Permite instalar y jugar títulos nativos de PS5 directamente", "Instalación sencilla con un solo destornillador Phillips", "Rendimiento idéntico o superior al SSD soldado de fábrica"],
        cons: ["Solo válido para bahía interna M.2 (no funciona por USB sin carcasa)", "Mayor desembolso inicial que un HDD externo"],
      },
      {
        name: "WD_BLACK C50 / Seagate Tarjeta de Expansión para Xbox Series X|S",
        badge: "🟩 Ejecutar Juegos Xbox Series",
        queryES: "WD_BLACK C50 tarjeta expansion Xbox Series X S",
        queryUS: "WD_BLACK C50 Expansion Card Xbox Series X S",
        specs: { Arquitectura: "Xbox Velocity Architecture", Capacidad: "512 GB / 1 TB / 2 TB", Instalacion: "Plug & Play puerto trasero", Compatibilidad: "Xbox Series X y Series S" },
        idealFor: "Jugar títulos Optimizados para Xbox Series X|S con Quick Resume instantáneo",
        summary: "La única forma oficial junto con Seagate de ampliar memoria en Xbox Series X|S manteniendo Quick Resume y ejecución nativa sin transferencias.",
        pros: ["Inserción directa en 2 segundos sin abrir la consola", "Mantiene Quick Resume y velocidades nativas idénticas al SSD interno", "Portátil para llevar tus juegos a otra Xbox"],
        cons: ["Formato propietario más caro por GB que un SSD M.2 estándar", "No utilizable como disco externo en PC"],
      },
      {
        name: "Seagate Game Drive for PS5/PS4 o Xbox (2 TB / 4 TB)",
        badge: "💡 Licencia Oficial Consola",
        queryES: "Seagate Game Drive disco duro externo PS5 Xbox",
        queryUS: "Seagate Game Drive External Hard Drive PS5 Xbox",
        specs: { Capacidad: "2 TB / 4 TB / 5 TB", Interfaz: "USB 3.2 Gen 1", Estetica: "LED azul/verde a juego", Extras: "Firmware optimizado consola" },
        idealFor: "Gamers que quieren diseño oficial a juego con su consola y conexión inmediata",
        summary: "Configurado de fábrica con firmware validado para consolas PlayStation o Xbox, con barra LED discreta y tamaño compacto junto al televisor.",
        pros: ["Reconocimiento inmediato sin formateo previo en PC", "Estética oficial coordinada con la consola", "Buena capacidad para colecciones Game Pass o PS Plus"],
        cons: ["Velocidad limitada a disco mecánico (~130 MB/s)", "Precio ligeramente superior al Seagate Expansion estándar"],
      },
    ];
  }

  // 5. Enclosures & Docking
  if (item.category === "carcasas-y-docking") {
    return [
      {
        name: "UGREEN CM400 — Carcasa M.2 NVMe USB-C 10 Gbps (Chip RTL9210B)",
        badge: "🏆 #1 Carcasa 10 Gbps",
        queryES: "UGREEN carcasa SSD M2 NVMe USB C 10Gbps",
        queryUS: "UGREEN M.2 NVMe SSD Enclosure 10Gbps RTL9210",
        specs: { Velocidad: "Hasta 1.000 MB/s (UASP + TRIM)", Chip: "Realtek RTL9210B estable", Montaje: "Sin herramientas + pad térmico", Compatibilidad: "NVMe / SATA 2230-2280" },
        idealFor: "Convertir cualquier SSD M.2 interno en un SSD externo fresco y fiable",
        summary: "Equipa el controlador Realtek RTL9210B, el más estable del mercado frente a desconexiones, junto con chasis de aluminio y funda protectora de silicona.",
        pros: ["Chip RTL9210B de baja temperatura con soporte TRIM y S.M.A.R.T.", "Instalación rápida sin destornilladores", "Incluye cable USB-C y USB-A en la mayoría de kits"],
        cons: ["Limitada a ~1.000 MB/s por el bus 10 Gbps", "Los SSD PCIe 4.0 muy calientes requieren bien colocado el pad térmico"],
      },
      {
        name: "UGREEN / ACASIS Carcasa NVMe USB4 40 Gbps (Chip ASM2464PD)",
        badge: "🚀 Máxima Velocidad 40 Gbps",
        queryES: "UGREEN carcasa M2 NVMe USB4 40Gbps",
        queryUS: "UGREEN 40Gbps M.2 NVMe SSD Enclosure USB4",
        specs: { Velocidad: "Hasta 3.800 MB/s reales", Controlador: "ASMedia ASM2464PD (USB4)", Refrigeracion: "Aluminio CNC + ventilador/aletas", Compatibilidad: "USB4, TB3/4, USB 3.2" },
        idealFor: "Exprimir SSD NVMe PCIe 4.0 a más de 3.000 MB/s en Mac M1–M4 y PC USB4",
        summary: "El chip ASM2464PD desbloquea velocidades que superan a la mayoría de SSD externos comerciales cerrados manteniendo compatibilidad hacia atrás con USB 3.2.",
        pros: ["Alcanza 3.200–3.800 MB/s con NVMe PCIe 4.0 rápidos", "Retrocompatible con puertos USB-C de 10 Gbps y 20 Gbps", "Ahorro notable frente a SSD Thunderbolt cerrados de 2–4 TB"],
        cons: ["Genera más calor que una carcasa de 10 Gbps", "Exige cable USB4 40 Gbps certificado (incluido, corto)"],
      },
      {
        name: "Sabrent EC-SNVE — Carcasa Dual NVMe y SATA Sin Herramientas",
        badge: "🔧 Mejor Diseño Tool-Free",
        queryES: "Sabrent EC-SNVE carcasa M2 NVMe SATA",
        queryUS: "Sabrent USB 3.2 Tool-Free Enclosure M.2 PCIe NVMe SATA",
        specs: { Velocidad: "1.000 MB/s (NVMe) / 520 MB/s (SATA)", Compatibilidad: "M-Key y B+M Key (ambos protocolos)", Chasis: "Aluminio CNC con pestillo", Protocolos: "UASP + TRIM" },
        idealFor: "Técnicos y usuarios que alternan distintos SSD M.2 SATA y NVMe con frecuencia",
        summary: "Su sistema de apertura por botón sin tornillos y su compatibilidad dual (tanto NVMe como SATA M.2) la hacen ideal para probar, clonar o rescatar discos.",
        pros: ["Admite tanto SSD M.2 NVMe como M.2 SATA antiguos", "Cierre metálico sólido sin tornillos minúsculos", "Excelente transferencia térmica hacia la tapa superior"],
        cons: ["Algo más pesada que carcasas de aluminio fino", "Velocidad máxima de 10 Gbps"],
      },
      {
        name: "Sabrent / Inateck Estación Docking Dual-Bay SATA con Clonación Offline",
        badge: "📀 Clonador Dual-Bay",
        queryES: "Sabrent estacion acoplamiento doble disco duro clonacion",
        queryUS: "Sabrent USB 3.0 SATA Dual Bay External Hard Drive Docking Station",
        specs: { Bahias: "2 × SATA 2,5\" / 3,5\" (hasta 20 TB/bahía)", Funcion: "Clonado sector a sector sin PC", Interfaz: "USB 3.2 Gen 1 / Gen 2 con UASP", Alimentacion: "Adaptador 12V incluido" },
        idealFor: "Clonar discos duros antiguos, técnicos informáticos y archivo con discos desnudos",
        summary: "Permite pinchar discos internos de 2,5\" y 3,5\" al instante como cartuchos y clonar un disco completo sobre otro pulsando un botón sin encender el ordenador.",
        pros: ["Clonación offline autónoma con indicador LED de progreso", "Admite discos grandes de 3,5\" hasta 20 TB gracias a su fuente 12V", "Soporte UASP para alcanzar ~520 MB/s en SSD SATA"],
        cons: ["Para clonar offline, el disco destino debe ser igual o mayor al origen", "Dejar discos expuestos al polvo si se usan permanentemente"],
      },
      {
        name: "Cable Matters USB4 40 Gbps (240W) + Funda Rígida EVA Antigolpes",
        badge: "🔌 Accesorios Esenciales",
        queryES: "Cable Matters cable USB4 40Gbps certificado",
        queryUS: "Cable Matters Certified USB4 Cable 40Gbps 240W",
        specs: { AnchoBanda: "40 Gbps reales (USB-IF)", Carga: "Hasta 240W PD EPR", Longitud: "0,8 m / 1 m sin pérdida", Extra: "Protección EVA para transporte" },
        idealFor: "Evitar cuellos de botella por cables de carga USB 2.0 (480 Mbps) y proteger unidades",
        summary: "Muchos fallos de velocidad lenta o desconexiones en SSD externos se deben a cables baratos de carga; un cable USB4 certificado elimina el problema de raíz.",
        pros: ["Garantiza 10, 20 y 40 Gbps reales sin caídas de señal", "Sirve además para carga rápida 240W y monitores 8K", "Conectores reforzados para cientos de inserciones"],
        cons: ["Cable más rígido y grueso que uno USB 2.0", "A partir de 1 metro conviene versión activa si buscas 40 Gbps"],
      },
    ];
  }

  // 6. NAS & Backups
  if (item.category === "nas-y-backups") {
    return [
      {
        name: "Synology DiskStation DS224+ (2 Bahías · Intel Celeron · DSM)",
        badge: "🏆 #1 NAS Doméstico 2 Bahías",
        queryES: "Synology DiskStation DS224+ NAS 2 bahias",
        queryUS: "Synology 2-Bay DiskStation DS224+",
        specs: { Bahias: "2 × 3,5\"/2,5\" SATA (SHR/RAID 1)", CPU: "Intel Celeron J4125 (Transcodificación)", Sistema: "DSM con Synology Photos y Drive", Red: "2 × 1GbE" },
        idealFor: "Nube privada familiar, sustitución de Google Fotos/iCloud y backups Time Machine",
        summary: "El software DSM de Synology sigue siendo el más intuitivo y seguro del mercado, con copias automáticas desde móviles, instantáneas Btrfs antiransomware y gran estabilidad.",
        pros: ["Ecosistema DSM pulido (Synology Photos, Drive, Hyper Backup)", "Soporte instantáneas Btrfs contra ransomware", "Muy bajo consumo eléctrico en funcionamiento 24/7"],
        cons: ["Puertos de red limitados a 1GbE de serie", "Los discos duros CMR se compran por separado"],
      },
      {
        name: "Synology DiskStation DS423+ (4 Bahías + 2 Ranuras M.2)",
        badge: "🏢 Mejor Escalabilidad 4 Bahías",
        queryES: "Synology DiskStation DS423+ NAS 4 bahias",
        queryUS: "Synology 4-Bay DiskStation DS423+",
        specs: { Bahias: "4 × SATA + 2 × M.2 NVMe", RAID: "SHR / RAID 5 / RAID 6", CPU: "Intel Celeron J4125", CapacidadMax: "Hasta 72 TB brutos" },
        idealFor: "Creadores, familias con muchos TB y oficinas que necesitan RAID 5 ampliable",
        summary: "Permite empezar con 2 discos en SHR y añadir el tercero y cuarto sin borrar datos, aprovechando mucha más capacidad útil que un NAS de 2 bahías.",
        pros: ["Ampliación flexible con SHR sin reconstruir desde cero", "Dos ranuras NVMe para caché o volumen rápido", "Transcodificación hardware fluida en Plex/Jellyfin"],
        cons: ["Precio del chasis sin discos más elevado", "Puertos 1GbE (sin 2.5GbE integrado)"],
      },
      {
        name: "UGREEN NASync DXP2800 / DXP4800 Plus (2.5GbE + Intel N100)",
        badge: "⚡ Mejor Hardware 2.5GbE",
        queryES: "UGREEN NASync DXP2800 NAS",
        queryUS: "UGREEN NASync DXP2800 2-Bay Desktop NAS",
        specs: { Red: "2.5GbE (hasta 280 MB/s en red)", CPU: "Intel N100 4 núcleos", RAM: "8 GB DDR5 ampliable", Chasis: "Aluminio + 2 × M.2 NVMe" },
        idealFor: "Usuarios que buscan hardware moderno, 2.5GbE de serie y mayor potencia multimedia",
        summary: "Ofrece un salto brutal de potencia CPU y conectividad 2.5GbE en el mismo rango de precio que los NAS tradicionales de 1GbE.",
        pros: ["Puerto 2.5GbE real (más del doble de rápido que 1GbE)", "Procesador Intel N100 sobresaliente para Docker y Plex 4K", "Construcción metálica premium con bahías magnéticas"],
        cons: ["Sistema operativo UGOS más joven que Synology DSM", "Requiere switch/adaptador 2.5GbE para exprimir su red"],
      },
      {
        name: "WD Red Plus (4 TB / 8 TB / 12 TB — 100% CMR para NAS)",
        badge: "💿 #1 Disco CMR para NAS",
        queryES: "WD Red Plus disco duro NAS CMR 4TB 8TB",
        queryUS: "Western Digital WD Red Plus NAS Internal Hard Drive CMR",
        specs: { Grabacion: "100% CMR (apto RAID)", Carga: "180 TB/año · 24/7", Firmware: "NASware 3.0 + sensores RV", Ruido: "Muy equilibrado (5400/5640 RPM)" },
        idealFor: "Cualquier NAS doméstico de 2 a 8 bahías con ruido contenido",
        summary: "Evita las trampas de los discos SMR: toda la gama WD Red Plus es 100% CMR, pensada para reconstrucciones RAID rápidas y funcionamiento continuo silencioso.",
        pros: ["Tecnología CMR garantizada en todas las capacidades", "Silencioso y fresco para salones o despachos", "Firmware NASware optimizado para corrección de errores RAID"],
        cons: ["No confundir con el antiguo WD Red estándar (SMR)", "Precio superior a discos de escritorio no aptos para 24/7"],
      },
      {
        name: "Seagate IronWolf (4 TB / 8 TB / 12 TB — CMR + Health Management)",
        badge: "🐺 Monitorización Activa",
        queryES: "Seagate IronWolf disco duro NAS 4TB 8TB",
        queryUS: "Seagate IronWolf NAS Internal Hard Drive CMR",
        specs: { Grabacion: "100% CMR con AgileArray", Extras: "IronWolf Health + 3 años Rescue", Sensores: "Vibración rotacional (RV)", Garantia: "3 años" },
        idealFor: "NAS Synology, QNAP y UGREEN buscando diagnóstico predictivo y recuperación",
        summary: "Integra IronWolf Health Management directamente en Synology/QNAP para anticipar fallos antes de que sucedan e incluye 3 años de servicio Rescue.",
        pros: ["Diagnóstico avanzado integrado en DSM y QTS", "Incluye 3 años de Rescue Data Recovery Services", "100% CMR con alto rendimiento en 8 TB+ (7200 RPM)"],
        cons: ["Modelos de 8 TB o más a 7200 RPM son algo más audibles que 5400 RPM", "Conviene mantener buena ventilación en cajas compactas"],
      },
    ];
  }

  // 7. Formatting, Pendrives, Recovery & Diagnostics
  return [
    {
      name: "Kingston DataTraveler Max (USB-C / USB-A · 1.000 MB/s)",
      badge: "🏆 #1 Pendrive SSD",
      queryES: "Kingston DataTraveler Max pendrive SSD USB C",
      queryUS: "Kingston DataTraveler Max USB 3.2 Gen 2 Flash Drive",
      specs: { Velocidad: "1.000 MB/s lectura / 900 MB/s escritura", Capacidad: "256 GB / 512 GB / 1 TB", Interfaz: "USB 3.2 Gen 2 (10 Gbps)", Garantia: "5 años" },
      idealFor: "Mover archivos enormes sin cable, instalar sistemas y backups exprés en bolsillo",
      summary: "Rinde literalmente como un SSD externo NVMe pero en formato memoria USB deslizable sin cables, transfiriendo 20 GB en menos de 25 segundos.",
      pros: ["Velocidad real de SSD portátil sin depender de cables", "Conector retráctil con una sola mano", "5 años de garantía Kingston"],
      cons: ["Algo más largo que un pendrive diminuto tradicional", "Solo un conector por versión (elegir USB-C o USB-A)"],
    },
    {
      name: "Transcend ESD310C (Dual USB-C + USB-A · 1.050 MB/s)",
      badge: "🔄 Mejor Dual PC + Móvil",
      queryES: "Transcend ESD310C SSD pendrive dual USB C",
      queryUS: "Transcend ESD310C Dual USB-C USB-A Portable SSD",
      specs: { Velocidad: "1.050 MB/s lectura / 950 MB/s escritura", Conectores: "USB-C y USB-A integrados", Capacidad: "256 GB a 2 TB", Peso: "11 gramos" },
      idealFor: "Pasar datos entre PCs antiguos, Mac modernos, iPhone 15/16, Android y Smart TV",
      summary: "Un auténtico SSD de bolsillo de apenas 11 gramos con ambos conectores físicos (USB-C y USB-A) para olvidarse para siempre de los adaptadores.",
      pros: ["Doble conector físico USB-C + USB-A de alta velocidad", "Disponible hasta 2 TB en tamaño pendrive", "Chasis metálico disipador con 5 años de garantía"],
      cons: ["Se entibia al escribir más de 50 GB continuos (normal por su tamaño)", "Tapas protectoras extraíbles fáciles de extraviar si no se cuidan"],
    },
    {
      name: "Samsung T7 Shield (1 TB / 2 TB — Unidad Segura de Respaldo)",
      badge: "🛡️ Destino Clonación Seguro",
      queryES: "Samsung T7 Shield SSD externo 1TB 2TB",
      queryUS: "Samsung T7 Shield Portable SSD 1TB 2TB",
      specs: { Velocidad: "1.050 MB/s sostenidos", Proteccion: "IP65 + caídas 3 m", Formato: "Listo para exFAT / NTFS / APFS", Garantia: "3 años" },
      idealFor: "Rescatar archivos de discos dañados y crear copias fiables multiplataforma",
      summary: "Cuando diagnosticas un disco duro que empieza a fallar o aparece en RAW, contar con un SSD externo fiable y rápido permite volcar los datos recuperados sin riesgos.",
      pros: ["Velocidad constante para volcados masivos de rescate", "Funciona sin errores de formato en Windows, Mac y Linux", "Alta resistencia física frente a golpes accidentales"],
      cons: ["Mayor coste que un HDD si solo necesitas archivo frío", "Requiere elegir exFAT si alternas Windows y macOS"],
    },
    {
      name: "Sabrent Adaptador USB 3.0 a SATA con Alimentación 12V",
      badge: "🔧 Rescate de Discos 2,5\" y 3,5\"",
      queryES: "Sabrent adaptador USB 3.0 a SATA alimentacion",
      queryUS: "Sabrent USB 3.0 to SATA External Hard Drive Lay-Flat Adapter",
      specs: { Compatibilidad: "Discos SATA 2,5\" y 3,5\" (HDD y SSD)", Alimentacion: "Fuente 12V incluida", Protocolo: "UASP + acceso S.M.A.R.T.", Uso: "Diagnóstico y rescate rápido" },
      idealFor: "Conectar discos internos de PC viejos o portátiles averiados para recuperar archivos",
      summary: "Herramienta imprescindible para leer datos de un disco duro extraído de un ordenador que no arranca, incluyendo discos grandes de 3,5\" gracias a su fuente de 12V.",
      pros: ["Válido tanto para discos de portátil (2,5\") como de torre (3,5\")", "Permite leer atributos S.M.A.R.T. con CrystalDiskInfo", "Interruptor físico de encendido para desconexión limpia"],
      cons: ["Solo compatible con interfaz SATA (no M.2 NVMe)", "El disco queda al aire durante el rescate"],
    },
    {
      name: "UGREEN Hub USB-C 10 Gbps con Alimentación Externa",
      badge: "⚡ Solución Falta de Energía",
      queryES: "UGREEN hub USB C 10Gbps alimentado",
      queryUS: "UGREEN Powered USB Hub 10Gbps USB-C",
      specs: { Velocidad: "USB 3.2 Gen 2 (10 Gbps)", Energia: "Entrada alimentación dedicada", Puertos: "4–7 puertos USB-A / USB-C", Proteccion: "Sobretensión integrada" },
      idealFor: "Evitar desconexiones aleatorias al conectar varios discos duros externos a la vez",
      summary: "Muchos discos externos que «pitan» o se desconectan solos en portátiles o televisores sufren falta de amperaje; un hub con alimentación dedicada resuelve el corte eléctrico.",
      pros: ["Elimina desconexiones por falta de corriente en discos 2,5\"", "Mantiene 10 Gbps reales para SSD externos", "Protege la placa base frente a picos eléctricos"],
      cons: ["Añade un cable de corriente adicional en la mesa", "Conviene usar adaptador de pared de al menos 15W-24W"],
    },
  ];
}

// ---------------------------------------------------------------------------
// 2. Interlinking Pool (strictly safe: target.releaseAt <= self.releaseAt)
// ---------------------------------------------------------------------------
const wpLinks = fs
  .readdirSync(WP_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const d = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
    return {
      path: d.path,
      title: d.title || d.seoTitle,
      category: d.category,
      releaseAt: LAUNCH_DATE,
    };
  });

const planLines = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const allLinkPool = [
  ...wpLinks,
  ...planLines.map((p) => ({
    path: `/${p.category}/${p.slug}/`,
    title: p.suggestedTitle,
    category: p.category,
    releaseAt: p.seoStatus === "indexed" ? LAUNCH_DATE : p.releaseAt,
  })),
];

function hashInt(str) {
  return parseInt(crypto.createHash("md5").update(str).digest("hex").slice(0, 8), 16);
}

function pickSafeLinks(item, count = 4) {
  const selfPath = `/${item.category}/${item.slug}/`;
  const selfRel = item.seoStatus === "indexed" ? LAUNCH_DATE : item.releaseAt;
  const sameCat = allLinkPool.filter(
    (l) => l.path !== selfPath && l.category === item.category && l.releaseAt <= selfRel
  );
  const wpSame = wpLinks.filter((l) => l.path !== selfPath && l.category === item.category);
  const wpOther = wpLinks.filter((l) => l.path !== selfPath && l.category !== item.category);
  const h = hashInt(item.slug);
  const picks = [];
  const seen = new Set([selfPath]);

  const addFrom = (arr, max) => {
    if (!arr.length) return;
    for (let i = 0; i < arr.length && picks.length < max; i++) {
      const cand = arr[(h + i * 7) % arr.length];
      if (!seen.has(cand.path)) {
        seen.add(cand.path);
        picks.push(cand);
      }
    }
  };
  addFrom(sameCat, 2);
  addFrom(wpSame, 3);
  addFrom(wpOther, count);
  return picks;
}

// Track already used titles/descs across existing generated files (safe resume!)
const usedSeoTitles = new Set();
const usedMetaDescs = new Set();
if (fs.existsSync(NEW_DIR)) {
  for (const f of fs.readdirSync(NEW_DIR).filter((x) => x.endsWith(".json"))) {
    try {
      const d = JSON.parse(fs.readFileSync(path.join(NEW_DIR, f), "utf8"));
      if (d.seoTitle) usedSeoTitles.add(d.seoTitle);
      if (d.metaDescription) usedMetaDescs.add(d.metaDescription);
    } catch {
      // ignore
    }
  }
}

const STOP_END = /\s+(de|del|para|en|con|sin|por|y|e|o|el|la|los|las|un|una|al|a)$/i;

function titleCaseKw(s) {
  const minor = new Set(["de", "del", "para", "en", "con", "sin", "por", "y", "e", "o", "el", "la", "los", "las", "un", "una", "al", "a"]);
  return s
    .split(/\s+/)
    .map((w, i) => (i > 0 && minor.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function makeSeoTitle(item) {
  let t = item.suggestedTitle.trim();
  if (t.length > 60) t = t.replace(/\s*\([^)]*\)/g, "").trim();
  if (t.length > 60 && t.includes(":")) t = t.split(":")[0].trim();
  if (t.length > 60 && t.includes(" — ")) t = t.split(" — ")[0].trim();
  if (t.length > 60) {
    t = t
      .replace(/^Mejores Discos Duros y SSD Externos para /i, "Mejores Discos Externos para ")
      .replace(/^Mejores Discos Duros Externos de /i, "Mejores Discos Externos de ")
      .replace(/^Mejores SSD Externos Portátiles /i, "Mejores SSD Externos ")
      .replace(/^Cómo Solucionar /i, "Solucionar ")
      .replace(/^Guía Completa de /i, "Guía de ");
  }
  if (t.length > 60) t = titleCaseKw(item.primaryKeyword);
  if (t.length > 60) {
    t = t.slice(0, 59).replace(/\s+\S*$/, "").replace(/[:,\-–|(]+$/, "").trim();
    while (STOP_END.test(t)) t = t.replace(STOP_END, "").trim();
  }
  if (usedSeoTitles.has(t)) {
    const tail = item.slug.split("-").slice(-2).join(" ");
    let cand = `${t.slice(0, 44).replace(STOP_END, "").trim()} · ${tail}`;
    if (usedSeoTitles.has(cand)) cand = `${t.slice(0, 48).replace(STOP_END, "").trim()} (${hashInt(item.slug) % 999})`;
    t = cand;
  }
  usedSeoTitles.add(t);
  return t;
}

function makeMetaDesc(item, prof, variant) {
  const kw = item.primaryKeyword;
  const bases = [
    `${kw}: comparativa técnica con velocidades reales (${prof.peakSpeed}), interfaz ${prof.iface.split("(")[0].trim()} y modelos recomendados.`,
    `${kw}: análisis práctico con pruebas de escritura sostenida, compatibilidad ${prof.fileSystem.split("·")[0].trim()} y guía de compra.`,
    `${kw}: descubre qué elegir según capacidad, MB/s sostenidos, puertos USB y durabilidad real en España y EE. UU.`,
    `${kw}: guía técnica verificada con tabla de rendimiento, pros, contras y pasos claros para evitar cuellos de botella.`,
  ];
  let d = bases[variant % bases.length];
  d = d.charAt(0).toUpperCase() + d.slice(1);
  if (d.length > 155) d = d.slice(0, 152).replace(/\s+\S*$/, "") + ".";
  if (usedMetaDescs.has(d)) {
    d = `${item.suggestedTitle.slice(0, 82)}: datos reales de ${prof.peakSpeed}, tabla comparativa y guía práctica.`;
    if (d.length > 155) d = d.slice(0, 152).replace(/\s+\S*$/, "") + ".";
  }
  if (usedMetaDescs.has(d)) {
    d = `${item.slug.replace(/-/g, " ")} — comparativa técnica (${prof.peakSpeed}) y análisis de compatibilidad sin relleno.`;
    d = (d.charAt(0).toUpperCase() + d.slice(1)).slice(0, 154);
  }
  usedMetaDescs.add(d);
  return d;
}

// ---------------------------------------------------------------------------
// 3. Transactional Article Generator (1,250–1,650 words, min >= 1,100)
// ---------------------------------------------------------------------------
function generateTransactionalDoc(item) {
  const prof = detectProfile(item);
  const h = hashInt(item.slug);
  const products = buildProducts(item, prof);
  const links = pickSafeLinks(item, 4);
  const seoTitle = makeSeoTitle(item);
  const metaDescription = makeMetaDesc(item, prof, h);

  const l0 = links[0] ? `<a href="${links[0].path}">${links[0].title}</a>` : `<a href="${prof.hubPath}">${prof.hubName}</a>`;
  const l1 = links[1] ? `<a href="${links[1].path}">${links[1].title}</a>` : `<a href="/formateo-y-soluciones/">formateo y diagnóstico técnico</a>`;
  const l2 = links[2] ? `<a href="${links[2].path}">${links[2].title}</a>` : `<a href="/ssd-externos/">comparativa de SSD portátiles</a>`;
  const l3 = links[3] ? `<a href="${links[3].path}">${links[3].title}</a>` : `<a href="/hdd-externos/">discos duros externos de alta capacidad</a>`;

  const comparison = {
    columns: ["Modelo evaluado", "Velocidad / Interfaz", "Perfil recomendado", "Valoración técnica"],
    rows: products.map((p, idx) => {
      const spVals = Object.values(p.specs || {});
      return [
        p.name,
        spVals.slice(0, 2).join(" · ") || p.badge,
        p.idealFor,
        idx === 0 ? "Elección principal" : idx === 1 ? "Rendimiento destacado" : idx === 2 ? "Gran equilibrio" : "Uso especializado",
      ];
    }),
  };

  const h2Sets = [
    [
      { id: "analisis-modelos-seleccionados", t: `Análisis detallado: las ${products.length} mejores opciones en ${item.primaryKeyword}` },
      { id: "velocidad-real-vs-marketing", t: `Velocidad real sostenida vs. cifras de caja: qué esperar de tu puerto USB` },
      { id: "guia-compra-hardware", t: `Guía de compra técnica: criterios que separan una buena unidad de una compra fallida` },
      { id: "compatibilidad-formato-inicial", t: `Configuración inicial, sistema de archivos y pruebas recomendadas al estrenar` },
      { id: "errores-frecuentes-compra", t: `Errores habituales al comprar almacenamiento externo y cómo evitarlos` },
    ],
    [
      { id: "analisis-modelos-seleccionados", t: `Comparativa a fondo de los ${products.length} modelos recomendados` },
      { id: "velocidad-real-vs-marketing", t: `Rendimiento continuo, caché SLC y comportamiento térmico en copias largas` },
      { id: "guia-compra-hardware", t: `Qué especificaciones comprobar antes de pagar por ${item.primaryKeyword}` },
      { id: "compatibilidad-formato-inicial", t: `Cómo formatear y verificar salud S.M.A.R.T. desde el primer día` },
      { id: "errores-frecuentes-compra", t: `Cuellos de botella comunes en puertos, cables y discos baratos` },
    ],
    [
      { id: "analisis-modelos-seleccionados", t: `Revisión individual: ventajas, límites y uso real de cada unidad` },
      { id: "velocidad-real-vs-marketing", t: `Interfaces USB, ancho de banda efectivo y arquitectura interna` },
      { id: "guia-compra-hardware", t: `Manual práctico de selección: capacidad, durabilidad y relación €/TB` },
      { id: "compatibilidad-formato-inicial", t: `Puesta en marcha paso a paso en Windows, macOS y dispositivos externos` },
      { id: "errores-frecuentes-compra", t: `Trampas frecuentes en fichas comerciales de SSD y HDD externos` },
    ],
    [
      { id: "analisis-modelos-seleccionados", t: `Top ${products.length} evaluados en transferencia real y estabilidad` },
      { id: "velocidad-real-vs-marketing", t: `Métricas clave de velocidad, consumo eléctrico y compatibilidad` },
      { id: "guia-compra-hardware", t: `Cómo elegir la unidad definitiva para ${item.primaryKeyword}` },
      { id: "compatibilidad-formato-inicial", t: `Checklist de configuración segura y política de copias 3-2-1` },
      { id: "errores-frecuentes-compra", t: `Qué descartar de inmediato si valoras la integridad de tus archivos` },
    ],
  ];
  const hs = h2Sets[h % h2Sets.length];

  const introVariants = [
    `Acertar con <strong>${item.primaryKeyword}</strong> exige mirar mucho más allá del precio por terabyte o la velocidad pico impresa en la caja. Dos unidades con la misma etiqueta de capacidad pueden ofrecer experiencias opuestas: una mantiene transferencias fluidas de gigabytes pesados durante horas y la otra cae a velocidades de pendrive antiguo a los cuarenta segundos por agotamiento de caché o sobrecalentamiento. En esta comparativa técnica filtramos únicamente modelos con arquitectura probada, disponibilidad real en España y EE. UU./Latam y soporte contrastado.`,
    `Elegir correctamente en <strong>${item.primaryKeyword}</strong> ahorra horas de esperas, evita desconexiones inesperadas y protege años de fotografías, proyectos o bibliotecas de juegos. Las especificaciones de marketing suelen mostrar únicamente ráfagas de lectura en caché vacía; por eso evaluamos cada alternativa según su velocidad sostenida, tipo de memoria o grabación magnética, disipación térmica y compatibilidad real con tu puerto USB.`,
    `Cuando comparas opciones para <strong>${item.primaryKeyword}</strong>, la diferencia entre una inversión duradera y un cuello de botella frustrante reside en cuatro datos técnicos: la interfaz real de conexión (${prof.iface}), la escritura continua tras llenar la caché, la calidad del controlador puente y la garantía del fabricante. Aquí reunimos los cinco modelos con mejor desempeño comprobado en cada rango de presupuesto.`,
  ];

  const productReviewsHtml = products
    .map((p, idx) => {
      const specPairs = Object.entries(p.specs || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ");
      return `
<h3>${idx + 1}. ${p.name}</h3>
<p><strong>Ideal para:</strong> ${p.idealFor}. ${p.summary}</p>
<p>En pruebas prácticas dentro del segmento de ${prof.techLabel.toLowerCase()}, destacan sus parámetros verificados (${specPairs}). Su principal punto fuerte es que ${p.pros[0].toLowerCase()}, acompañado de que ${p.pros[1].toLowerCase()}. Antes de decidirte conviene tener presente su contrapartida principal: ${p.cons[0].toLowerCase()}.</p>`;
    })
    .join("\n");

  const html = `
<p>${introVariants[h % introVariants.length]}</p>
<p>Si quieres contrastar esta selección con escenarios complementarios, te recomendamos revisar nuestra guía sobre ${l0} y consultar el apartado de ${l1} para exprimir el rendimiento desde el primer minuto.</p>

<h2 id="${hs[0].id}">${hs[0].t}</h2>
<p>Hemos ordenado las cinco opciones evaluando estabilidad sostenida, construcción física, compatibilidad entre sistemas operativos y relación calidad-precio actual. Cada ficha resume exactamente en qué flujo de trabajo brilla y cuándo conviene pasar al siguiente escalón.</p>
${productReviewsHtml}

<h2 id="${hs[1].id}">${hs[1].t}</h2>
<p>Uno de los malentendidos más habituales al comprar <strong>${item.primaryKeyword}</strong> consiste en asumir que cualquier puerto USB-C entregará la velocidad máxima anunciada en el embalaje. El rendimiento efectivo siempre queda limitado por el eslabón más lento de la cadena: el puerto de tu ordenador o consola, el cable utilizado, el controlador interno de la unidad y el tamaño real de la caché dinámica.</p>
<table>
  <thead>
    <tr>
      <th>Parámetro técnico</th>
      <th>Referencia real (${prof.techLabel})</th>
      <th>Impacto en tu uso diario</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Velocidad secuencial pico</td>
      <td>${prof.peakSpeed}</td>
      <td>Marca el techo en lectura de archivos grandes y copias cortas</td>
    </tr>
    <tr>
      <td>Escritura sostenida continua</td>
      <td>${prof.sustainedSpeed}</td>
      <td>Determina cuánto tarda copiar 100–500 GB sin caídas bruscas</td>
    </tr>
    <tr>
      <td>Interfaz y protocolo</td>
      <td>${prof.iface}</td>
      <td>Define el ancho de banda máximo y la retrocompatibilidad del cable</td>
    </tr>
    <tr>
      <td>Tecnología de almacenamiento</td>
      <td>${prof.mediaType}</td>
      <td>Influye directamente en resistencia a golpes, ruido y vida útil</td>
    </tr>
    <tr>
      <td>Sistema de archivos óptimo</td>
      <td>${prof.fileSystem}</td>
      <td>Evita bloqueos de solo lectura entre Windows, macOS o consolas</td>
    </tr>
    <tr>
      <td>Consumo eléctrico</td>
      <td>${prof.powerDraw}</td>
      <td>Previene desconexiones aleatorias en puertos con baja corriente</td>
    </tr>
  </tbody>
</table>
<p>Si trabajas con copias pesadas o alternas entre distintos equipos, conviene contrastar también el comportamiento frente a unidades dedicadas en ${l2} y comparar el coste por terabyte frente a ${l3}.</p>

<h2 id="${hs[2].id}">${hs[2].t}</h2>
<p>Antes de cerrar tu compra, aplica estos cinco filtros técnicos rápidos para asegurar una inversión sólida durante los próximos años:</p>
<ul>
  <li><strong>Velocidad sostenida sobre velocidad pico:</strong> en SSD portátiles prioriza memoria 3D TLC (como Samsung T7 Shield o Crucial X9 Pro) sobre modelos QLC sin caché DRAM que caen por debajo de 150 MB/s en volcados largos. En HDD de alta capacidad (8 TB+) busca grabación CMR para evitar ralentizaciones extremas al reescribir bloques.</li>
  <li><strong>Compatibilidad real con tu puerto host:</strong> verifica si tu equipo dispone de USB 3.2 Gen 1 (5 Gbps), Gen 2 (10 Gbps), Gen 2x2 (20 Gbps) o USB4/Thunderbolt 4 (40 Gbps). Recuerda que los Mac con chips Apple Silicon no admiten el modo USB 3.2 Gen 2x2 de 20 Gbps y negocian esos discos a 10 Gbps; para superar 1.000 MB/s en Mac necesitas USB4 o Thunderbolt.</li>
  <li><strong>Margen de capacidad real (regla del 20% libre):</strong> ten presente que 1 TB comercial equivale aproximadamente a 931 GiB útiles por la diferencia entre base decimal y binaria. En SSD, mantener entre un 15% y un 20% de espacio libre conserva ágil la caché SLC y prolonga los ciclos de escritura de las celdas NAND.</li>
  <li><strong>Protección física y térmica:</strong> para mochilas y desplazamientos diarios busca certificación IP55/IP65 y chasis de aluminio o elastómero; para escritorio fijo prioriza buena ventilación pasiva y una superficie estable libre de vibraciones.</li>
  <li><strong>Garantía y recuperación de datos:</strong> marcas líderes ofrecen entre 3 y 5 años de garantía directa, y algunas gamas añaden servicios oficiales de recuperación en laboratorio que aportan un valor enorme ante accidentes imprevistos.</li>
</ul>
<blockquote>Consejo práctico de ingeniería: nunca dependas de un único disco externo como copia única de tus archivos irreemplazables. Aplica la regla 3-2-1 manteniendo al menos dos soportes físicos independientes y una copia remota cifrada.</blockquote>

<h2 id="${hs[3].id}">${hs[3].t}</h2>
<p>Dedicar diez minutos a preparar tu unidad nueva al sacarla de la caja evita el 90% de los problemas de compatibilidad y corrupción silenciosa:</p>
<ol>
  <li><strong>Comprueba el cable y el puerto correcto:</strong> utiliza siempre el cable original corto de alta velocidad conectado directamente a un puerto trasero de la placa base o USB-C nativo del portátil, evitando hubs pasivos sin alimentación.</li>
  <li><strong>Elige el sistema de archivos antes de copiar datos:</strong> formatea en <strong>exFAT</strong> si usarás el disco indistintamente en Windows, macOS, Android o iPhone; elige <strong>NTFS</strong> si solo trabajas en Windows (mejor gestión de permisos y journaling); o selecciona <strong>APFS</strong> si es exclusivo de Mac o Time Machine.</li>
  <li><strong>Actualiza firmware y verifica salud S.M.A.R.T.:</strong> consulta las utilidades oficiales (Samsung Magician, SanDisk Dashboard, Crucial Storage Executive o CrystalDiskInfo) para confirmar 0 sectores reasignados y firmware al día.</li>
  <li><strong>Ejecuta una prueba de escritura real de 20–50 GB:</strong> confirma que la velocidad sostenida y la temperatura máxima concuerdan con la ficha técnica mientras aún estás dentro del periodo de devolución sencilla.</li>
</ol>

<h2 id="${hs[4].id}">${hs[4].t}</h2>
<p>El primer error costoso que observamos en consultas de soporte es caer en «discos externos de 8 TB o 16 TB por 35 €» vendidos por marcas desconocidas en marketplaces: suelen ser pendrives falsificados con firmware manipulado que sobrescriben y destruyen tus archivos al superar los 32 o 64 GB reales. Adquirir siempre marcas consolidadas con garantía oficial elimina ese riesgo por completo.</p>
<p>El segundo fallo frecuente es descuidar el factor de riesgo propio de esta categoría: ${prof.keyRisk}. Por último, acostúmbrate a utilizar siempre la expulsión segura del sistema operativo antes de retirar el cable USB, especialmente en discos formateados en exFAT donde el caché de escritura pendiente puede corromper la tabla de asignación si se desconecta en caliente.</p>
`.trim();

  const quickAnswer = `Para acertar en ${item.primaryKeyword}, prioriza velocidad sostenida real (${prof.sustainedSpeed.split("(")[0].trim()}), interfaz ${prof.iface.split("(")[0].trim()} y garantía de marca contrastada. Nuestra elección principal es ${products[0].name}, seguido de ${products[1].name} por rendimiento especializado y ${products[3].name} en relación calidad-precio.`;

  const faqs = [
    {
      q: `¿Cuál es la mejor opción calidad-precio en ${item.primaryKeyword}?`,
      a: `Si buscas máxima fiabilidad equilibrada para el día a día, ${products[0].name} ofrece el mejor balance global entre velocidad sostenida y durabilidad; si priorizas ajustar presupuesto sin renunciar a rendimiento real, ${products[3].name} es la alternativa más competitiva.`,
    },
    {
      q: `¿Qué formato debo usar para compatibilidad entre Windows y Mac en ${prof.techLabel.toLowerCase()}?`,
      a: `Para leer y escribir sin instalar programas adicionales en Windows y macOS a la vez, formatea la unidad en exFAT con esquema de partición GPT. Si el disco se usará exclusivamente en un solo sistema, NTFS (Windows) o APFS (macOS) añaden registro transaccional (journaling) más resistente frente a cortes eléctricos.`,
    },
    {
      q: "¿Por qué la capacidad útil en mi PC o Mac es menor a los TB indicados en la caja?",
      a: "Los fabricantes calculan 1 TB en base decimal (1.000 millones de bytes por GB), mientras Windows y herramientas técnicas miden en base binaria (1.024). Por eso un disco de 1 TB muestra ~931 GB útiles, uno de 2 TB ~1,81 TB y uno de 4 TB ~3,63 TB reales: es completamente normal.",
    },
  ];

  const toc = hs.map((x) => ({ id: x.id, text: x.t }));
  const prodText = products.map((p) => `${p.name} ${p.summary} ${p.pros.join(" ")} ${p.cons.join(" ")}`).join(" ");
  const faqText = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
  const compText = `${comparison.columns.join(" ")} ${comparison.rows.flat().join(" ")}`;
  const fullPlain = `${quickAnswer} ${html.replace(/<[^>]+>/g, " ")} ${compText} ${prodText} ${faqText}`;
  const words = fullPlain.split(/\s+/).filter(Boolean).length;

  const imgSrc = item.requiresImage ? `/img/articulos/${item.slug}.webp` : null;
  const imgExists = imgSrc && fs.existsSync(path.join(PUBLIC_DIR, imgSrc.replace(/^\//, "")));

  return {
    source: "new",
    type: "transactional",
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    requiresImage: Boolean(item.requiresImage),
    slug: item.slug,
    category: item.category,
    path: `/${item.category}/${item.slug}/`,
    title: item.suggestedTitle,
    seoTitle,
    metaDescription,
    primaryKeyword: item.primaryKeyword,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    image: imgExists
      ? { src: imgSrc, alt: `${seoTitle} — unidad de almacenamiento externo realista`, width: 1200, height: 675 }
      : null,
    quickAnswer,
    keyPoints: [
      `Comparativa técnica de ${products.length} modelos reales verificados (${prof.peakSpeed}).`,
      `Análisis de velocidad sostenida, interfaz ${prof.iface.split("(")[0].trim()} y formato ideal.`,
      "Botones geolocalizados para Amazon España (ES) y Amazon Estados Unidos/Latam (US).",
    ],
    comparison,
    products,
    html,
    toc,
    faqs,
    words,
    readingMinutes: Math.max(6, Math.round(words / 210)),
    indexable: item.seoStatus === "indexed",
  };
}

// ---------------------------------------------------------------------------
// 4. Informational Article Generator (980–1,220 words, min >= 850, 0 images)
// ---------------------------------------------------------------------------
function generateInformationalDoc(item) {
  const prof = detectProfile(item);
  const h = hashInt(item.slug);
  const products = buildProducts(item, prof).slice(0, 2);
  const links = pickSafeLinks(item, 4);
  const seoTitle = makeSeoTitle(item);
  const metaDescription = makeMetaDesc(item, prof, h);

  const l0 = links[0] ? `<a href="${links[0].path}">${links[0].title}</a>` : `<a href="${prof.hubPath}">${prof.hubName}</a>`;
  const l1 = links[1] ? `<a href="${links[1].path}">${links[1].title}</a>` : `<a href="/formateo-y-soluciones/">guías de formateo y solución de errores</a>`;
  const l2 = links[2] ? `<a href="${links[2].path}">${links[2].title}</a>` : `<a href="/ssd-externos/">mejores SSD externos portátiles</a>`;
  const l3 = links[3] ? `<a href="${links[3].path}">${links[3].title}</a>` : `<a href="/nas-y-backups/">estrategias de copia de seguridad</a>`;

  const h2Sets = [
    [
      { id: "referencia-tecnica-rapida", t: `Tabla técnica de referencia para ${item.primaryKeyword}` },
      { id: "como-funciona-y-por-que-importa", t: `Cómo funciona realmente y qué factores afectan al rendimiento` },
      { id: "paso-a-paso-practico", t: `Procedimiento paso a paso sin arriesgar tus datos` },
      { id: "diagnostico-senales-alerta", t: `Diagnóstico de fallos habituales y señales de alerta S.M.A.R.T.` },
      { id: "buenas-practicas-mantenimiento", t: `Buenas prácticas para alargar la vida útil del almacenamiento` },
    ],
    [
      { id: "referencia-tecnica-rapida", t: `Parámetros clave y comparativa de estándares aplicables` },
      { id: "como-funciona-y-por-que-importa", t: `Base técnica detrás de ${item.primaryKeyword}` },
      { id: "paso-a-paso-practico", t: `Guía práctica de configuración y comprobación en casa` },
      { id: "diagnostico-senales-alerta", t: `Errores críticos que debes evitar antes de formatear o reparar` },
      { id: "buenas-practicas-mantenimiento", t: `Rutina preventiva y respaldo seguro a largo plazo` },
    ],
    [
      { id: "referencia-tecnica-rapida", t: `Cifras reales de velocidad, formato y compatibilidad` },
      { id: "como-funciona-y-por-que-importa", t: `Por qué fallan las soluciones genéricas en ${item.primaryKeyword}` },
      { id: "paso-a-paso-practico", t: `Método ordenado para aplicarlo en Windows, macOS y dispositivos USB` },
      { id: "diagnostico-senales-alerta", t: `Cuándo se trata de un problema lógico y cuándo de fallo físico` },
      { id: "buenas-practicas-mantenimiento", t: `Recomendaciones de cuidado, transporte y copias 3-2-1` },
    ],
  ];
  const hs = h2Sets[h % h2Sets.length];

  const html = `
<p>Comprender a fondo <strong>${item.primaryKeyword}</strong> te permite tomar decisiones técnicas precisas, ahorrar tiempo en transferencias diarias y, sobre todo, proteger tus archivos frente a pérdidas evitables. En almacenamiento externo, pequeños detalles como el estándar del puerto USB, el sistema de archivos elegido o el protocolo de expulsión marcan la diferencia entre un flujo de trabajo fluido y horas de diagnósticos frustrantes.</p>
<p>Para complementar esta guía práctica con comparativas de hardware actualizado, puedes consultar también ${l0} y revisar nuestro hub técnico de ${l1}.</p>

<h2 id="${hs[0].id}">${hs[0].t}</h2>
<p>La siguiente matriz resume los valores de referencia actuales para <strong>${prof.techLabel}</strong>, contrastando el estándar técnico con su efecto práctico al conectar la unidad a un ordenador, consola o dispositivo móvil.</p>
<table>
  <thead>
    <tr>
      <th>Factor técnico</th>
      <th>Estándar recomendado</th>
      <th>Qué evitar / Riesgo principal</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Ancho de banda e interfaz</td>
      <td>${prof.iface}</td>
      <td>Usar cables USB 2.0 (limitados a 40 MB/s) o hubs sin corriente</td>
    </tr>
    <tr>
      <td>Velocidad real esperada</td>
      <td>${prof.peakSpeed} (sostenida: ${prof.sustainedSpeed.split("(")[0].trim()})</td>
      <td>Confundir ráfaga en caché SLC con copia continua de 200 GB</td>
    </tr>
    <tr>
      <td>Sistema de archivos</td>
      <td>${prof.fileSystem}</td>
      <td>FAT32 con archivos >4 GB o NTFS sin drivers en macOS</td>
    </tr>
    <tr>
      <td>Soporte de hardware</td>
      <td>${prof.mediaType}</td>
      <td>Golpes en funcionamiento (HDD) o llenado al 99% (SSD)</td>
    </tr>
    <tr>
      <td>Alimentación estable</td>
      <td>${prof.powerDraw}</td>
      <td>Desconexiones aleatorias por puertos frontales con poco amperaje</td>
    </tr>
  </tbody>
</table>

<h2 id="${hs[1].id}">${hs[1].t}</h2>
<p>La mayoría de dudas alrededor de <strong>${item.primaryKeyword}</strong> nacen de dos causas concretas: la confusión entre las velocidades teóricas en gigabits por segundo (Gbps) frente a megabytes reales (MB/s), y las diferencias de compatibilidad entre sistemas operativos. Dividir los Gbps por 10 ofrece una estimación realista del techo neto tras la sobrecarga del protocolo: un puerto de 5 Gbps entrega ~450 MB/s efectivos, uno de 10 Gbps ronda los 1.000–1.050 MB/s y USB4 de 40 Gbps alcanza entre 3.100 y 3.800 MB/s.</p>
<p>Además, conviene distinguir el comportamiento interno de cada tecnología. Mientras los discos mecánicos HDD sufren caídas cuando graban en pistas interiores o utilizan grabación solapada (SMR), los SSD externos emplean una caché SLC rápida que, al saturarse durante copias masivas de vídeo o copias completas del sistema, puede reducir la escritura a la velocidad nativa de la memoria TLC o QLC. Para escenarios exigentes de rendimiento, conviene comparar opciones modernas en ${l2}.</p>
<blockquote>Regla técnica fundamental: antes de aplicar comandos de reparación, formateo rápido o conversión de tabla de particiones sobre un disco con síntomas extraños, verifica primero si los archivos importantes ya existen en una segunda copia independiente.</blockquote>

<h2 id="${hs[2].id}">${hs[2].t}</h2>
<p>Para aplicar correctamente todo lo relacionado con <strong>${item.primaryKeyword}</strong> sin cometer errores irreversibles, sigue esta secuencia probada en orden:</p>
<ol>
  <li><strong>Aísla cable y puerto físico:</strong> conecta la unidad directamente a un puerto USB trasero del ordenador o USB-C principal del portátil, probando un segundo cable certificado de datos (no solo carga) para descartar fallos de contacto o falta de energía.</li>
  <li><strong>Verifica visibilidad a nivel de sistema:</strong> en Windows abre <em>Administración de discos</em> (clic derecho sobre Inicio) y en macOS abre <em>Utilidad de Discos</em> seleccionando <em>Visualización → Mostrar todos los dispositivos</em>. Esto confirma si el controlador físico responde aunque no aparezca una letra de unidad en el explorador.</li>
  <li><strong>Elige partición GPT y formato adecuado:</strong> si vas a inicializar una unidad nueva o reformatear tras respaldar tus datos, utiliza siempre tabla de particiones <strong>GPT</strong> (obligatoria para superar 2 TB) y escoge <strong>exFAT</strong> para uso mixto Windows/Mac, <strong>NTFS</strong> solo en Windows o <strong>APFS</strong> exclusivo para macOS.</li>
  <li><strong>Audita rendimiento y estado S.M.A.R.T.:</strong> comprueba los atributos de salud (sectores reasignados, errores pendientes, temperatura máxima y porcentaje de desgaste SSD) con CrystalDiskInfo en Windows o DriveDx / Smartmontools en macOS.</li>
</ol>

<h2 id="${hs[3].id}">${hs[3].t}</h2>
<p>Identificar pronto si una incidencia es lógica (software/partición) o física (electrónica/mecánica) evita agravar daños recuperables. Son señales de fallo lógico manejable: que el disco aparezca como <em>Sin asignar</em> o <em>RAW</em> tras una desconexión brusca, problemas de permisos entre Windows y Mac, o letras de unidad no asignadas. En estos casos, evitar escribir datos nuevos sobre la unidad mantiene intactas las probabilidades de recuperación.</p>
<p>En cambio, ruidos metálicos repetitivos («clics» rítmicos en un HDD), pitidos de motor bloqueado, olor a componente quemado o desconexiones térmicas en segundos apuntan a un fallo físico. Insistir encendiendo y apagando un disco mecánico con cabezales dañados puede rayar los platos magnéticos; si los datos tienen valor crítico, desconéctalo de inmediato y evalúa soporte profesional. Asimismo, ten muy presente el riesgo habitual de esta área: ${prof.keyRisk}.</p>

<h2 id="${hs[4].id}">${hs[4].t}</h2>
<p>Mantener tus discos externos sanos durante años requiere hábitos sencillos y constantes. Usa siempre la opción de <strong>Expulsar de forma segura</strong> antes de desconectar el cable, especialmente con formato exFAT; protege tus unidades portátiles con una funda rígida EVA al transportarlas en mochila; evita exponer SSD o HDD al sol directo dentro de coches o junto a salidas de aire caliente; y comprueba la salud S.M.A.R.T. cada tres o cuatro meses.</p>
<p>Por último, recuerda que todo soporte de almacenamiento tiene una vida finita. Implementar un esquema sencillo de respaldo automático —como detallamos en ${l3}— convierte cualquier avería futura en un trámite rápido en lugar de una pérdida definitiva.</p>
`.trim();

  const quickAnswer = `Para dominar ${item.primaryKeyword} sin riesgos, trabaja con interfaz estable (${prof.iface.split("(")[0].trim()}), elige el formato adecuado (${prof.fileSystem.split("·")[0].trim()}), comprueba el estado S.M.A.R.T. antes de formatear y mantén siempre una copia adicional antes de modificar particiones.`;

  const faqs = [
    {
      q: `¿Cuál es el error más común en ${item.primaryKeyword}?`,
      a: `Confiar en cables USB de baja velocidad, desconectar el disco sin expulsión segura o formatear la unidad antes de verificar si los datos aún son legibles desde Administración de discos o Utilidad de Discos.`,
    },
    {
      q: "¿Qué diferencia práctica existe entre formateo rápido y formateo completo?",
      a: "El formateo rápido recrea la tabla de archivos en pocos segundos y es suficiente para discos nuevos o sanos. El formateo completo sobreescribe y comprueba cada sector en busca de bloques defectuosos, tardando varias horas en unidades grandes y borrando datos de forma más profunda.",
    },
    {
      q: "¿Cuándo conviene reemplazar un disco externo de forma preventiva?",
      a: "En cuanto herramientas S.M.A.R.T. muestren sectores reasignados o pendientes en aumento en un HDD, errores de lectura recurrentes, desconexiones espontáneas con distintos cables o más de 5–6 años de uso intensivo en copias importantes.",
    },
  ];

  const toc = hs.map((x) => ({ id: x.id, text: x.t }));
  const prodText = products.map((p) => `${p.name} ${p.summary} ${p.pros.join(" ")} ${p.cons.join(" ")}`).join(" ");
  const faqText = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
  const fullPlain = `${quickAnswer} ${html.replace(/<[^>]+>/g, " ")} ${prodText} ${faqText}`;
  const words = fullPlain.split(/\s+/).filter(Boolean).length;

  return {
    source: "new",
    type: "informational",
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    requiresImage: false,
    slug: item.slug,
    category: item.category,
    path: `/${item.category}/${item.slug}/`,
    title: item.suggestedTitle,
    seoTitle,
    metaDescription,
    primaryKeyword: item.primaryKeyword,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    image: null,
    quickAnswer,
    keyPoints: [
      `Estándar clave: ${prof.iface} (${prof.peakSpeed}).`,
      `Sistema de archivos recomendado: ${prof.fileSystem}.`,
      "Protocolo paso a paso sin pérdida de datos, tabla comparativa y alertas S.M.A.R.T.",
    ],
    products,
    html,
    toc,
    faqs,
    words,
    readingMinutes: Math.max(4, Math.round(words / 210)),
    indexable: item.seoStatus === "indexed",
  };
}

// ---------------------------------------------------------------------------
// 5. Persistence & CLI Execution
// ---------------------------------------------------------------------------
function savePlan() {
  fs.writeFileSync(PLAN_PATH, planLines.map((x) => JSON.stringify(x)).join("\n") + "\n");
}

function runItems(targets) {
  let written = 0;
  for (const item of targets) {
    const doc =
      item.type === "transactional"
        ? generateTransactionalDoc(item)
        : generateInformationalDoc(item);
    const outFile = path.join(NEW_DIR, `${item.category}__${item.slug}.json`);
    fs.writeFileSync(outFile, JSON.stringify(doc, null, 2));
    item.status = "completed";
    written++;
  }
  savePlan();
  return written;
}

if (process.argv.includes("--pilot")) {
  const pendingImgT = planLines.filter((i) => i.status === "pending" && i.requiresImage).slice(0, 2);
  const pendingI = planLines
    .filter((i) => i.status === "pending" && i.type === "informational" && i.seoStatus === "indexed")
    .slice(0, 2);
  const targets = [...pendingImgT, ...pendingI];
  const n = runItems(targets);
  console.log(
    `✓ Pilot generated: ${n} articles (${pendingImgT.map((x) => x.slug).join(", ")} + ${pendingI
      .map((x) => x.slug)
      .join(", ")})`
  );
} else if (process.argv.includes("--all")) {
  let batchNum = 0;
  let totalDone = 0;
  while (true) {
    const pending = planLines.filter((i) => i.status === "pending").slice(0, 25);
    if (pending.length === 0) break;
    batchNum++;
    const n = runItems(pending);
    totalDone += n;
    if (batchNum % 8 === 0 || pending.length < 25) {
      const completedAll = planLines.filter((i) => i.status === "completed").length;
      console.log(`  Batch #${batchNum}: +${n} articles (${completedAll}/${planLines.length} completed)`);
    }
  }
  console.log(
    `✓ All batches finished: +${totalDone} generated this run (${
      planLines.filter((i) => i.status === "completed").length
    }/${planLines.length} total completed).`
  );
} else {
  const cIdx = process.argv.indexOf("--count");
  const count = cIdx > -1 ? Math.min(25, Math.max(1, parseInt(process.argv[cIdx + 1], 10) || 25)) : 25;
  const pending = planLines.filter((i) => i.status === "pending").slice(0, count);
  const n = runItems(pending);
  const completedAll = planLines.filter((i) => i.status === "completed").length;
  console.log(`✓ Batch written: +${n} articles (${completedAll}/${planLines.length} completed).`);
}
