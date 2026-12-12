export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/discoexterno-chat";

export const CHAT_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVod2p2dWhiaW1xYWt2enFidnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MTk0MDEsImV4cCI6MjA4NDA5NTQwMX0.bU9VYNS6MGE-Dx4OrD45t6jb4AAtv3da_DLPFXNLnb4";

export const CHAT_DEFAULT_WELCOME =
  "¡Hola! Soy el Asesor Técnico IA de DiscoExterno.com. Pregúntame cómo elegir entre SSD y HDD externo, qué capacidad necesitas, compatibilidad con PC, Mac, PS5, Xbox o iPhone Pro, o cómo formatear en exFAT/NTFS/APFS sin perder datos.";

export const CHAT_STARTER_OPTIONS = [
  "¿Mejor SSD externo de 2 TB calidad-precio?",
  "¿Qué formato usar para Mac y Windows a la vez?",
  "Disco externo compatible con PS5 y PS4",
  "Mi disco externo no aparece en el PC",
];
