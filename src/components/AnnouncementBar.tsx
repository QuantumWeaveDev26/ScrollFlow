import Link from "next/link";
import { LIBRARY_COUNTS } from "@/data/catalog";

export function AnnouncementBar() {
  return (
    <div className="announcement-bar bg-tide grain">
      <div className="announcement-inner">
        <span className="announcement-dot animate-pulse-dot" />
        <span className="announcement-tag">Open Access</span>
        <span>
          Full library — {LIBRARY_COUNTS.total} templates, Walk-In sites,
          components, shaders &amp; MCP
        </span>
        <Link href="/templates" className="announcement-cta">
          Explore library →
        </Link>
      </div>
    </div>
  );
}
