"use client";

import { useFormStatus } from "react-dom";

// A form's button. It waits while the form is being saved, and can ask first.
export function SendButton({ children, className = "btn", ask }: { children: React.ReactNode; className?: string; ask?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} onClick={e => { if (ask && !confirm(ask)) e.preventDefault(); }}>{children}</button>;
}
