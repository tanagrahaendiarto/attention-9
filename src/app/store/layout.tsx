import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-chrome";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <><SiteHeader /><main id="konten" tabIndex={-1}>{children}</main></>;
}
