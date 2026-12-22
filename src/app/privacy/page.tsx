import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "Privacy Policy — Scrolltide",
};

const SECTIONS = [
  {
    title: "What this covers",
    body: "This policy explains what information Scrolltide collects when you create an account, subscribe to weekly Friday drop emails, save favorites, or submit a Studio project brief.",
  },
  {
    title: "What we collect",
    body: "Only what you explicitly submit: your name and email address for accounts, newsletter signups, or Studio contact forms, plus your saved favorites list.",
  },
  {
    title: "What we don't do",
    body: "We never sell your email address, run third-party ad trackers, or share your project briefs with outside parties.",
  },
  {
    title: "How long we keep it",
    body: "Account and saved-library records stay active while you use Scrolltide. Newsletter subscriptions remain active until you unsubscribe.",
  },
  {
    title: "Your rights",
    body: "You may request export or deletion of your account data or newsletter email at any time by emailing support@scrolltide.co.",
  },
  {
    title: "Children",
    body: "Scrolltide is intended for general developer and design audiences and does not knowingly collect data from children under 13.",
  },
  {
    title: "Changes to this policy",
    body: "Material changes will be posted on this page with an updated revision date.",
  },
  {
    title: "Contact",
    body: "Privacy inquiries: support@scrolltide.co.",
  },
];

export default function PrivacyPage() {
  return (
    <SiteShell>
      <article style={{ padding: "76px 0 112px" }}>
        <div className="st-container" style={{ maxWidth: 760 }}>
          <div className="st-eyebrow">Legal · Updated August 12, 2026</div>
          <h1 className="st-section-title" style={{ marginTop: 12, marginBottom: 36 }}>
            Privacy Policy
          </h1>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {SECTIONS.map((s) => (
              <section key={s.title}>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 700, marginBottom: 8 }}>
                  {s.title}
                </h2>
                <p style={{ fontSize: 15.5, lineHeight: 1.75, color: "var(--color-mist)" }}>
                  {s.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
