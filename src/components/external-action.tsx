import { getTicketUrl } from "@/lib/site";
import { Icon } from "./icon";

export function externalUrl(value: string | null, requirePage = false) {
  const input = value?.trim();
  if (!input || !/^https:\/\/[^\s[\]]+$/i.test(input)) return null;

  try {
    const url = new URL(input);
    if (url.username || url.password || (requirePage && url.pathname === "/" && !url.search)) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

type ExternalActionProps = {
  url: string | null;
  label: string;
  unavailable: string;
  kind: "ticket" | "submission";
  compact?: boolean;
  context?: string;
};

export function ExternalAction({ url, label, unavailable, kind, compact, context }: ExternalActionProps) {
  const href = externalUrl(url);
  const className = `action action--${kind}${compact ? " action--compact" : ""}`;
  const icon = kind === "ticket" ? "ticket" : "external";
  const accessibleLabel = context ? `${label}: ${context}` : label;
  const status = compact ? "Belum tersedia" : unavailable;

  if (href) {
    return (
      <a
        className={className}
        href={href}
        target={kind === "ticket" ? "_blank" : undefined}
        rel={kind === "ticket" ? "noopener noreferrer" : undefined}
        aria-label={context ? accessibleLabel : undefined}
      >
        <Icon name={icon} />
        {label}
        {!compact && kind === "ticket" && <Icon name="external" />}
      </a>
    );
  }

  return (
    <button
      className={className}
      type="button"
      disabled
      aria-label={context ? `${label} ${status}. ${context}` : undefined}
    >
      <Icon name={icon} />
      <span>
        {label} <small>{status}</small>
      </span>
    </button>
  );
}

export function TicketAction({ compact }: { compact?: boolean }) {
  const url = getTicketUrl();
  if (!externalUrl(url)) {
    return <span className={`action action--ticket${compact ? " action--compact" : ""}`} aria-disabled="true"><Icon name="ticket" /> Tiket Segera Hadir</span>;
  }
  return (
    <ExternalAction
      kind="ticket"
      label="Beli Tiket"
      unavailable="Tautan tiket belum tersedia"
      url={url}
      compact={compact}
    />
  );
}
