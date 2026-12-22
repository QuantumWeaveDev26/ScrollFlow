import Link from "next/link";
import { LIBRARY_COUNTS } from "@/data/catalog";

export function AnnouncementBar() {
  return (
    <div className="announcement-bar bg-tide grain">
      <div className="announcement-inner">
        <span className="announcement-dot animate-pulse-dot" />
        <span className="announcement-tag">Open Access</span>
        <span className="announcement-copy">
          {LIBRARY_COUNTS.templates} templates, {LIBRARY_COUNTS.walkIn} Walk-In
          sites &amp; MCP
        </span>
        <Link href="/templates" className="announcement-cta">
          Explore →
        </Link>
      </div>
    </div>
  );
}
