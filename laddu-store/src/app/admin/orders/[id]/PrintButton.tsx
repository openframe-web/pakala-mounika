"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn btn-outline min-h-11 print:hidden">
      Print packing slip
    </button>
  );
}
