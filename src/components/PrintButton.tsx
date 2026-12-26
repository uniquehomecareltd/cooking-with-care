"use client";

export function PrintButton({ label = "Print this menu" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-primary no-print mt-4" onClick={() => window.print()}>
      {label}
    </button>
  );
}
