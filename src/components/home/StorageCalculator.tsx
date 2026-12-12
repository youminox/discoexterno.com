"use client";

import { useEffect, useState } from "react";
import { buildAmazonUrl, detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

type DeviceTarget = "win_mac" | "mac_only" | "win_only" | "console" | "iphone_pro";
type Workload = "backup" | "photos_raw" | "video_4k" | "gaming";
type UsbPort = "usb30" | "usb10" | "usb20" | "usb40";

const PORT_SPEEDS: Record<UsbPort, { label: string; ssdRealMBs: number; hddRealMBs: number }> = {
  usb30: { label: "USB 3.0 / 3.2 Gen 1 (5 Gbps)", ssdRealMBs: 430, hddRealMBs: 135 },
  usb10: { label: "USB-C 3.2 Gen 2 (10 Gbps)", ssdRealMBs: 980, hddRealMBs: 145 },
  usb20: { label: "USB-C 3.2 Gen 2x2 (20 Gbps)", ssdRealMBs: 1850, hddRealMBs: 145 },
  usb40: { label: "USB4 / Thunderbolt 4 (40 Gbps)", ssdRealMBs: 3200, hddRealMBs: 150 },
};

export default function StorageCalculator() {
  const [tb, setTb] = useState<number>(2);
  const [device, setDevice] = useState<DeviceTarget>("win_mac");
  const [workload, setWorkload] = useState<Workload>("video_4k");
  const [port, setPort] = useState<UsbPort>("usb10");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  // Binary TiB real usable capacity (1 TB decimal = 0.90949 TiB)
  const usableTiB = (tb * 0.90949).toFixed(2);
  const usableGiB = Math.round(tb * 931.32);

  // Recommended File System
  const fileSystem =
    device === "win_mac"
      ? { name: "exFAT", note: "Lectura y escritura nativa en Windows y macOS sin límite de 4 GB por archivo." }
      : device === "mac_only"
        ? { name: "APFS (GUID)", note: "Nativo de macOS, obligatorio para Time Machine moderno y óptimo en SSD." }
        : device === "win_only"
          ? { name: "NTFS (GPT)", note: "Máxima estabilidad, registro transaccional (journaling) y cifrado BitLocker." }
          : device === "iphone_pro"
            ? { name: "exFAT / APFS", note: "Requerido por iPhone 15/16 Pro por USB-C para grabar Apple ProRes 4K directo." }
            : { name: "Almacenamiento Ampliado / exFAT", note: "Formato propio desde consola para juegos; exFAT para capturas y backups." };

  // SSD vs HDD Recommendation
  const needsSsd = workload === "video_4k" || workload === "photos_raw" || device === "iphone_pro" || tb <= 2;
  const speedMBs = needsSsd ? PORT_SPEEDS[port].ssdRealMBs : PORT_SPEEDS[port].hddRealMBs;
  const copy100GbSeconds = Math.round((100 * 1024) / speedMBs);
  const copyLabel =
    copy100GbSeconds < 60
      ? `${copy100GbSeconds} segundos`
      : `${Math.floor(copy100GbSeconds / 60)} min ${copy100GbSeconds % 60} s`;

  const estPhotos = Math.round((Number(usableGiB) * 1024) / 35); // ~35 MB RAW
  const est4kHours = Math.round(Number(usableGiB) / 45); // ~45 GB/h 4K 100Mbps
  const estGames = Math.round(Number(usableGiB) / 75); // ~75 GB AAA game

  const recommendedProduct = needsSsd
    ? port === "usb40"
      ? {
          name: `SSD Externo USB4 / Thunderbolt 4 de ${tb} TB`,
          queryES: `SSD externo USB4 Thunderbolt 4 ${tb}TB`,
          queryUS: `USB4 Thunderbolt 4 external SSD ${tb}TB`,
        }
      : {
          name: `Samsung T7 Shield / Crucial X9 Pro ${tb} TB (USB-C)`,
          queryES: `Samsung T7 Shield ${tb}TB SSD externo USB-C`,
          queryUS: `Samsung T7 Shield ${tb}TB Portable SSD USB-C`,
        }
    : tb >= 8
      ? {
          name: `WD Elements Desktop / Seagate Expansion ${tb} TB (3,5")`,
          queryES: `WD Elements Desktop ${tb}TB disco duro externo sobremesa`,
          queryUS: `WD ${tb}TB Elements Desktop External Hard Drive`,
        }
      : {
          name: `WD Elements / Toshiba Canvio Basics ${tb} TB Portátil`,
          queryES: `WD Elements ${tb}TB disco duro externo portatil USB 3.0`,
          queryUS: `WD ${tb}TB Elements Portable External Hard Drive`,
        };

  return (
    <section id="calculadora-almacenamiento" className="scroll-mt-24 border-y border-[var(--line)] bg-[#f8fafc] py-16">
      <div className="wrap">
        <div className="max-w-3xl">
          <p className="eyebrow">Herramienta Interactiva Gratuita</p>
          <h2 className="section-title mt-2 text-[#0b1220]">
            Calculadora de Capacidad Real, Formato Ideal y Selector SSD vs HDD
          </h2>
          <p className="mt-3 text-base text-[var(--muted)]">
            Calcula al instante cuántos GiB reales utilizables tendrás tras el formateo, qué sistema de archivos elegir
            sin borrar datos entre dispositivos y cuánto tardará en copiar 100 GB según tu puerto USB.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Controls */}
          <div className="space-y-6 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="tb-range" className="font-display text-sm font-extrabold text-[#0b1220]">
                  1. Capacidad nominal del disco
                </label>
                <span className="rounded-full bg-sky-100 px-3 py-0.5 font-display text-sm font-extrabold text-[#0369a1]">
                  {tb} TB
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[1, 2, 4, 5, 8, 12, 16, 20].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTb(v)}
                    className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                      tb === v
                        ? "bg-[#0284c7] text-white shadow-sm"
                        : "border border-[var(--line)] bg-[#f8fafc] text-[#334155] hover:border-sky-400"
                    }`}
                  >
                    {v} TB
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display text-sm font-extrabold text-[#0b1220]">
                2. ¿En qué dispositivo(s) lo conectarás?
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {[
                  { id: "win_mac", label: "Windows + macOS (ambos)" },
                  { id: "mac_only", label: "Solo Mac / Time Machine" },
                  { id: "win_only", label: "Solo Windows 11/10" },
                  { id: "console", label: "PS5 / PS4 / Xbox" },
                  { id: "iphone_pro", label: "iPhone 15/16 Pro (ProRes)" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDevice(opt.id as DeviceTarget)}
                    className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      device === opt.id
                        ? "border-2 border-[#0284c7] bg-sky-50 text-[#0369a1]"
                        : "border border-[var(--line)] bg-white text-[#334155] hover:border-sky-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display text-sm font-extrabold text-[#0b1220]">3. Uso principal</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {[
                  { id: "video_4k", label: "Edición Vídeo 4K / ProRes" },
                  { id: "photos_raw", label: "Fotografía RAW / Diseño" },
                  { id: "gaming", label: "Biblioteca de Juegos" },
                  { id: "backup", label: "Backup Masivo / Archivo" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWorkload(opt.id as Workload)}
                    className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      workload === opt.id
                        ? "border-2 border-[#0284c7] bg-sky-50 text-[#0369a1]"
                        : "border border-[var(--line)] bg-white text-[#334155] hover:border-sky-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="port-select" className="font-display text-sm font-extrabold text-[#0b1220]">
                4. Puerto USB disponible en tu equipo
              </label>
              <select
                id="port-select"
                value={port}
                onChange={(e) => setPort(e.target.value as UsbPort)}
                className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[#f8fafc] px-3.5 py-2.5 text-sm font-semibold text-[#0b1220] outline-none focus:border-[#0284c7]"
              >
                {Object.entries(PORT_SPEEDS).map(([k, info]) => (
                  <option key={k} value={k}>
                    {info.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Technical Output */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-gradient-to-br from-[#060b14] via-[#0b172a] to-[#0a223b] p-6 text-white shadow-xl sm:p-7">
            <div>
              <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
                Diagnóstico Técnico en Tiempo Real
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] font-semibold text-slate-400">Capacidad real útil</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-white">{usableTiB} TiB</p>
                  <p className="text-[11px] text-[#38bdf8]">≈ {usableGiB.toLocaleString("es-ES")} GiB reales</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] font-semibold text-slate-400">Tecnología óptima</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#22d3ee]">
                    {needsSsd ? "SSD NVMe" : "HDD CMR"}
                  </p>
                  <p className="text-[11px] text-slate-300">~{speedMBs.toLocaleString("es-ES")} MB/s reales</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
                  Formato recomendado: {fileSystem.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{fileSystem.note}</p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-display text-base font-extrabold text-white">
                    {estPhotos.toLocaleString("es-ES")}
                  </p>
                  <p className="text-[10px] text-slate-400">Fotos RAW 35 MB</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-display text-base font-extrabold text-white">{est4kHours} h</p>
                  <p className="text-[10px] text-slate-400">Vídeo 4K (100 Mbps)</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-display text-base font-extrabold text-white">{estGames}</p>
                  <p className="text-[10px] text-slate-400">Juegos AAA (~75 GB)</p>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-300">
                Tiempo estimado para copiar <strong>100 GB</strong> en tu puerto{" "}
                <strong className="text-white">{PORT_SPEEDS[port].label}</strong>:{" "}
                <span className="font-extrabold text-[#67e8f9]">{copyLabel}</span>.
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-xs text-slate-400">Recomendación directa para este perfil:</p>
              <p className="mt-0.5 font-display text-base font-extrabold text-white">{recommendedProduct.name}</p>
              <a
                href={buildAmazonUrl(recommendedProduct, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="btn btn-electric mt-3.5 w-full py-3 text-sm"
              >
                Ver opciones de {tb} TB en {region === "ES" ? "Amazon.es" : "Amazon.com"} →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
