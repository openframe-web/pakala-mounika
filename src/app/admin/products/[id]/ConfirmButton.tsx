"use client";

export function ConfirmButton({ formAction, message, className, children }: { formAction: (fd: FormData) => void; message: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      formAction={formAction}
      formNoValidate
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
