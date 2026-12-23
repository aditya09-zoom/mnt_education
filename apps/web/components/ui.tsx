import Link from "next/link";

export function Label({
  children,
  tone = "green",
}: {
  children: React.ReactNode;
  tone?: "green" | "gold" | "gray" | "orange" | "blue";
}) {
  const styles: Record<string, string> = {
    green:
      "border border-mmt-green/15 bg-mmt-tint text-mmt-green",
    gold:
      "border border-mmt-gold/35 bg-mmt-neutral text-mmt-forest",
    gray:
      "border border-slate-200 bg-mmt-neutral text-mmt-black",
    orange:
      "border border-mmt-gold/35 bg-mmt-neutral text-mmt-forest",
    blue:
      "border border-mmt-green/15 bg-mmt-tint text-mmt-green",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
        styles[tone] ?? styles.green
      }`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-mmt-gold"
      />
      {children}
    </span>
  );
}

export function Button({
  href = "/colleges",
  children,
  gold = false,
  variant,
}: {
  href?: string;
  children: React.ReactNode;
  gold?: boolean;
  variant?: "primary" | "secondary" | "gold";
}) {
  const resolved = variant ?? (gold ? "gold" : "primary");

  const variantClass = {
    primary:
      "border border-mmt-green bg-mmt-green text-white shadow-sm hover:-translate-y-0.5 hover:border-mmt-gold/70 hover:bg-mmt-forest hover:shadow-md focus-visible:outline-mmt-green",
    secondary:
      "border border-mmt-green/45 bg-white text-mmt-green shadow-sm hover:-translate-y-0.5 hover:border-mmt-gold hover:bg-mmt-tint/50 hover:shadow-md focus-visible:outline-mmt-green",
    gold:
      "border border-mmt-gold bg-mmt-gold text-mmt-black shadow-sm hover:-translate-y-0.5 hover:bg-mmt-gold-soft hover:shadow-md focus-visible:outline-mmt-gold",
  }[resolved];

  return (
    <Link
      href={href}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${variantClass}`}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={resolved === "primary" ? "text-mmt-gold-soft" : ""}
      >
        →
      </span>
    </Link>
  );
}

export const card =
  "rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200";
