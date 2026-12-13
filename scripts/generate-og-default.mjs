#!/usr/bin/env node
/**
 * Generates a lightweight (< 45 KB) branded 1200x675 OpenGraph default image
 * at public/img/og-default.webp for Home, Category Hubs, Discover & articles without custom photography.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "img", "og-default.webp");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060b14"/>
      <stop offset="55%" stop-color="#0b172a"/>
      <stop offset="100%" stop-color="#0c2744"/>
    </linearGradient>
    <radialGradient id="glow1" cx="85%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="15%" cy="82%" r="45%">
      <stop offset="0%" stop-color="#4f46e5" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#4f46e5" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#glow1)"/>
  <rect width="1200" height="675" fill="url(#glow2)"/>
  <rect x="72" y="74" width="14" height="527" rx="7" fill="url(#bar)"/>
  <rect x="120" y="92" width="330" height="44" rx="22" fill="#0e2a47" stroke="#22d3ee" stroke-opacity="0.45"/>
  <text x="148" y="121" fill="#67e8f9" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="18" font-weight="700" letter-spacing="2">GUÍAS TÉCNICAS Y COMPARATIVAS</text>
  <text x="120" y="255" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="82" font-weight="800" letter-spacing="-2">Disco<tspan fill="#38bdf8">Externo</tspan>.com</text>
  <text x="120" y="338" fill="#cbd5e1" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="32" font-weight="500">Velocidades reales en MB/s, pruebas sostenidas y compatibilidad</text>
  <text x="120" y="384" fill="#94a3b8" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="26" font-weight="500">SSD Portátiles USB4 · Discos HDD 1–24 TB · PS5/PS4/Xbox · Mac · NAS · Formateo</text>
  <g transform="translate(120, 455)">
    <rect x="0" y="0" width="215" height="64" rx="14" fill="#0f2238" stroke="#38bdf8" stroke-opacity="0.35"/>
    <text x="24" y="28" fill="#67e8f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">INTERFACES</text>
    <text x="24" y="51" fill="#ffffff" font-family="system-ui, sans-serif" font-size="20" font-weight="800">USB 3.2 · USB4</text>

    <rect x="235" y="0" width="225" height="64" rx="14" fill="#0f2238" stroke="#38bdf8" stroke-opacity="0.35"/>
    <text x="259" y="28" fill="#67e8f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">SISTEMAS</text>
    <text x="259" y="51" fill="#ffffff" font-family="system-ui, sans-serif" font-size="20" font-weight="800">PC · Mac · Consolas</text>

    <rect x="480" y="0" width="235" height="64" rx="14" fill="#0f2238" stroke="#38bdf8" stroke-opacity="0.35"/>
    <text x="504" y="28" fill="#67e8f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">FORMATOS</text>
    <text x="504" y="51" fill="#ffffff" font-family="system-ui, sans-serif" font-size="20" font-weight="800">exFAT · NTFS · APFS</text>

    <rect x="735" y="0" width="245" height="64" rx="14" fill="#0f2238" stroke="#38bdf8" stroke-opacity="0.35"/>
    <text x="759" y="28" fill="#67e8f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">ANÁLISIS</text>
    <text x="759" y="51" fill="#ffffff" font-family="system-ui, sans-serif" font-size="20" font-weight="800">TLC/QLC · CMR/SMR</text>
  </g>
</svg>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(OUT);
const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log(`✓ Generated ${OUT} (${kb} KB, 1200x675)`);
