# discoexterno.com

Plataforma editorial en español sobre almacenamiento externo (SSD portátiles USB-C / USB4 / Thunderbolt 4, discos duros externos HDD de 1 TB a 24 TB, consolas PS5 / Xbox / Steam Deck, Mac / ProRes 4K, carcasas NVMe M.2, NAS domésticos y formateo/diagnóstico), migrada desde WordPress hacia **Next.js 16 (App Router) + Vercel ISR (`revalidate = 86400`, costo $0)**.

## Arquitectura y SEO
- **Migración depurada de WordPress:** 58 artículos conservados/potenciados (`200 OK`), 138 redirecciones `301` de un solo salto y 330 bajas `410 Gone` de contenido matricial obsoleto.
- **Catálogo editorial:** 1.658 artículos en disco (58 WP + 800 transaccionales + 800 informativos), con 20 fotografías `.webp < 100 KB` en artículos transaccionales destacados del Día 1.
- **Bóveda progresiva ISR:** 378 artículos indexables desde el Día 1 (`2026-12-12`) + 1.280 artículos en bóveda liberados diariamente al 10% mensual (`2026-12-13` → `2027-08-09`).
- **Sitemap maestro (Google Search Console):** `https://discoexterno.com/sitemap-index.xml`

## Comandos principales
- `npm run build`: regenera el índice (`prebuild`) y compila la app para Vercel.
- `npm run verify:wp`: comprueba migración, redirecciones `301` y bajas `410`.
- `npm run validate:articles`: ejecuta la auditoría de calidad editorial y enlaces temporales.
- `npm run vault -- status`: muestra el estado actual de la bóveda ISR.
