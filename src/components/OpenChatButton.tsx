"use client";

export default function OpenChatButton({
  label = "Consultar al Asesor IA",
  className = "btn btn-electric",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("de-open-chat"))}
      className={className}
    >
      {label}
    </button>
  );
}
