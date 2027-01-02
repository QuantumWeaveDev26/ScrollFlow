import { useState, useEffect } from "react";
type Build = { id: string; name: string; created: number };
type State = {
  activity?: { views: number; leads: number };
  sites: { site: string; current: string | null }[];
  builds: Build[];
  versions: Build[];
  inbox: {
    id: string;
    created: number;
    kind: string;
    email: string;
    details: string;
    total: number;
  }[];
};
const label = (b: Build) =>
  b.name +
  " · " +
  new Date(b.created).toLocaleString() +
  " · " +
  b.id.slice(0, 6);
export function Releases({ latest, busy }: { latest?: string; busy: boolean }) {
  const [data, setData] = useState<State>();
  const [site, select] = useState("");
  const [revision, refresh] = useState(0);
  const [pending, setPending] = useState(false);
  const [message, notify] = useState("");
  useEffect(() => {
    let ignore = false;
    fetch("/api/releases?site=" + encodeURIComponent(site), {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) {
          if (!ignore) {
            setData(undefined);
            notify(
              r.status === 401
                ? "Sign in before building to publish a stable website."
                : "Publishing requires the hosted studio.",
            );
          }
          return;
        }
        const state = await r.json();
        if (!ignore) setData(state);
      })
      .catch(() => {
        if (!ignore) notify("Could not load releases.");
      });
    return () => {
      ignore = true;
    };
  }, [site, revision, latest]);
  async function change(build?: string) {
    if (
      !confirm(
        !build
          ? "Take this site offline? Its versions and inbox will be kept."
          : site
            ? "Replace the public website at this URL?"
            : "Publish this build to a public, searchable URL?",
      )
    )
      return;
    setPending(true);
    try {
      const r = await fetch("/api/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: site || undefined,
          build,
          action: build ? "publish" : "pause",
        }),
      });
      if (!r.ok) throw Error();
      const next = await r.json();
      setData(undefined);
      select(next.site);
      refresh((n) => n + 1);
      notify(build ? "Website published." : "Website offline.");
    } catch {
      notify("Release failed. Refresh and try again.");
    } finally {
      setPending(false);
    }
  }
  const active = data?.sites.find((s) => s.site === site)?.current;
  const builds = [
    ...(data?.builds || []),
    ...(data?.versions || []).filter(
      (b) => !data?.builds.some((x) => x.id === b.id),
    ),
  ];
  return (
    <details
      style={{
        borderTop: "1px solid #39534e",
        paddingTop: 14,
        overflowWrap: "anywhere",
      }}
    >
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>
        Publish & manage websites
      </summary>
      <p role="status">{message}</p>
      {!data && message.startsWith("Sign in") && <a href="/login">Log in</a>}
      {data && (
        <fieldset
          disabled={pending || busy}
          style={{
            border: 0,
            padding: 0,
            minWidth: 0,
            display: "grid",
            gap: 12,
          }}
        >
          <label>
            Destination{" "}
            <select
              aria-label="Publishing destination"
              style={{
                maxWidth: "100%",
                padding: 8,
                color: "#142126",
                background: "white",
              }}
              value={site}
              onChange={(e) => {
                select(e.target.value);
                setData(undefined);
                notify("");
              }}
            >
              <option value="">New public website</option>
              {data.sites.map((s) => (
                <option key={s.site} value={s.site}>
                  {s.current
                    ? builds.find((b) => b.id === s.current)?.name || "Online"
                    : "Offline"}{" "}
                  · {s.site.slice(5, 13)}
                </option>
              ))}
            </select>
          </label>
          {active && (
            <div>
              <a
                className="btn-primary btn-sm"
                target="_blank"
                rel="noreferrer"
                href={"/api/sites/" + site + "/index.html"}
              >
                Visit public site ↗
              </a>{" "}
              <button className="btn-secondary btn-sm" onClick={() => change()}>
                Take offline
              </button>
            </div>
          )}
          <small>
            Choose a saved build. Public links stay active until taken offline.
            Earlier versions can be restored without clearing submissions.
          </small>
          <div style={{ maxHeight: 220, overflow: "auto" }}>
            {!builds.length &&
              "Prepare a build while signed in to see it here."}
            {builds.map((b) => (
              <div
                key={b.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 0",
                  borderBottom: "1px solid #39534e",
                }}
              >
                <span style={{ flex: "1 1 180px" }}>
                  {label(b)} {latest === b.id ? "· Latest build" : ""}
                </span>
                {active === b.id ? (
                  <strong>Live</strong>
                ) : (
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() => change(b.id)}
                  >
                    {data.versions.some((v) => v.id === b.id)
                      ? "Restore version"
                      : site
                        ? "Publish update"
                        : "Publish website"}
                  </button>
                )}
              </div>
            ))}
          </div>
          {site && (
            <>
              <div>
                {data.activity && (
                  <p>
                    Last 30 days · {data.activity.views} page loads ·{" "}
                    {data.activity.leads} requests
                  </p>
                )}
                Inbox · latest {data.inbox.length}{" "}
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => refresh((n) => n + 1)}
                >
                  Refresh inbox
                </button>
              </div>
              <div style={{ maxHeight: 280, overflow: "auto" }}>
                {data.inbox.map((m) => (
                  <details key={m.id}>
                    <summary style={{ cursor: "pointer" }}>
                      {m.kind} · {m.email} ·{" "}
                      {new Date(m.created).toLocaleString()}
                    </summary>
                    <p style={{ whiteSpace: "pre-wrap" }}>{m.details}</p>
                    <a
                      className="btn-secondary btn-sm"
                      href={
                        "mailto:" +
                        encodeURIComponent(m.email) +
                        "?subject=" +
                        encodeURIComponent(
                          m.kind === "appointment"
                            ? "Your appointment request"
                            : "Your website enquiry",
                        )
                      }
                    >
                      Reply by email
                    </a>
                    {m.total > 0 && "₹" + m.total}
                  </details>
                ))}
              </div>
            </>
          )}
        </fieldset>
      )}
    </details>
  );
}
