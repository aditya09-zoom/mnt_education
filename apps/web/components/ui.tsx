import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Chhota label pill
export function Label({ children, tone = "orange" }: { children: React.ReactNode; tone?: "orange" | "blue" | "gray" }) {
  const t = { orange: "bg-accent/10 text-accent", blue: "bg-brand/10 text-brand", gray: "bg-slate-100 text-slate-600" }[tone];
  return <span className={`inline-block rounded px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${t}`}>{children}</span>;
}

// Primary button (navy / gold)
export function Button({ href = "/colleges", children, gold = false }: { href?: string; children: React.ReactNode; gold?: boolean }) {
  const c = gold ? "bg-gold text-navy hover:brightness-95" : "bg-navy text-white hover:bg-brand";
  return (
    <Link href={href} className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${c}`}>
      {children} <ArrowRight size={14} />
    </Link>
  );
}

export const card = "rounded-2xl border border-slate-100 bg-white shadow-sm";
