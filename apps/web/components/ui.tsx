import { LoadingLinkButton } from "./LoadingButton";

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

  return (
    <LoadingLinkButton
      href={href}
      variant={resolved}
      size="md"
      rounded="full"
      loadingText="Opening..."
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={resolved === "primary" ? "text-mmt-gold-soft" : ""}
      >
        →
      </span>
    </LoadingLinkButton>
  );
}

export const card =
  "rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200";
