import { LOGO_INNER, LOGO_VIEWBOX } from "./logo-paths";

export function Logo({ className, title = "Kabana House" }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className={className}
      role="img"
      aria-label={title}
      fill="currentColor"
      dangerouslySetInnerHTML={{ __html: LOGO_INNER }}
    />
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  // Path from simple-icons (CC0)
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d={WA_PATH} />
    </svg>
  );
}

import { siWhatsapp } from "simple-icons";
const WA_PATH = siWhatsapp.path;
