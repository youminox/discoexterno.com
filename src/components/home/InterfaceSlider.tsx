"use client";

import { useState } from "react";

const INTERFACES = [
  {
    id: "usb30",
    label: "USB 3.0 (5 Gbps)",
    realSpeed: "130 – 450 MB/s",
    copy50GB: "2 – 6 minutos",
    cable: "USB-A / Micro-B / USB-C",
    bestFor: "Discos duros HDD externos de 1 TB a 24 TB, backups familiares y almacenamiento frío PS4/PS5.",
    warning: "Un SSD de 10 Gbps conectado aquí quedará limitado a ~440 MB/s reales.",
  },
  {
    id: "usb10",
    label: "USB 3.2 Gen 2 (10 Gbps)",
    realSpeed: "950 – 1.050 MB/s",
    copy50GB: "~52 segundos",
    cable: "USB-C 10 Gbps (E-Marker)",
    bestFor: "El punto dulce universal para Samsung T7 Shield, SanDisk Extreme, Crucial X9 Pro, Mac M1–M4 e iPhone Pro.",
    warning: "Compatible con casi todos los portátiles y consolas modernas sin calentamiento excesivo.",
  },
  {
    id: "usb20",
    label: "USB 3.2 Gen 2x2 (20 Gbps)",
    realSpeed: "1.800 – 2.000 MB/s",
    copy50GB: "~28 segundos",
    cable: "USB-C 20 Gbps corto (≤ 0,5 m)",
    bestFor: "PC Windows de escritorio/gaming con placa base 2x2 (Samsung T9, Crucial X10 Pro, Kingston XS2000).",
    warning: "Los Mac Apple Silicon NO soportan 2x2: bajarán automáticamente a 10 Gbps (~950 MB/s).",
  },
  {
    id: "usb40",
    label: "USB4 / Thunderbolt 4 (40 Gbps)",
    realSpeed: "2.800 – 3.800 MB/s",
    copy50GB: "~15 segundos",
    cable: "Certificado USB4 / TB4 40 Gbps",
    bestFor: "Edición 4K/8K RAW en tiempo real, Mac Studio/Pro, carcasas NVMe M.2 PCIe Gen 4 con controlador ASM2464PD.",
    warning: "Requiere buena disipación de aluminio o ventilador silencioso para evitar thermal throttling.",
  },
];

export default function InterfaceSlider() {
  const [idx, setIdx] = useState(1);
  const current = INTERFACES[idx];

  return (
    <section className="py-16">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Comparador de Ancho de Banda</p>
            <h2 className="section-title mt-2 text-[#0b1220]">Velocidad real por interfaz USB y Thunderbolt</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTERFACES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIdx(i)}
                className={`cursor-pointer rounded-full px-4 py-2 font-display text-xs font-extrabold transition ${
                  idx === i
                    ? "bg-[#0b1220] text-[#38bdf8] shadow-md"
                    : "border border-[var(--line)] bg-white text-[#334155] hover:border-[#0284c7]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid gap-6 rounded-3xl border border-[var(--line)] bg-gradient-to-br from-[#f0f7ff] via-white to-[#f8fafc] p-6 shadow-xs md:grid-cols-3 sm:p-8">
          <div className="rounded-2xl bg-[#0b1220] p-6 text-white">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">{current.label}</p>
            <p className="mt-3 font-display text-3xl font-extrabold text-white">{current.realSpeed}</p>
            <p className="mt-1 text-xs text-slate-400">Transferencia secuencial real medida</p>
            <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-300">
              <p>
                Copia de 50 GB: <strong className="text-[#38bdf8]">{current.copy50GB}</strong>
              </p>
              <p className="mt-1">
                Cable requerido: <strong className="text-white">{current.cable}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-[var(--line)] bg-white p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284c7]">Escenario ideal</p>
            <p className="mt-2 text-sm leading-relaxed text-[#1e293b]">{current.bestFor}</p>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">Nota de ingeniería</p>
            <p className="mt-2 text-sm leading-relaxed text-amber-950">{current.warning}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
