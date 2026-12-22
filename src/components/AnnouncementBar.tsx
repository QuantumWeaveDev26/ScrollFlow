import Link from "next/link";

export function AnnouncementBar() {
  return (
    <div className="announcement-bar bg-tide grain">
      <div className="announcement-inner">
        <span className="announcement-dot animate-pulse-dot" />
        <span className="announcement-tag">Open Access</span>
        <span>Full library — 209 templates, components, shaders &amp; MCP</span>
        <Link href="/templates" className="announcement-cta">
          Explore library →
        </Link>
      </div>
    </div>
  );
}
