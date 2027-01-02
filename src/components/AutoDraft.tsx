"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATES } from "@/data/catalog";
import { defaults, templateSite } from "@/lib/templateSite";
import { prepareDraft, ranked } from "@/lib/autoDraft";

export function AutoDraft() {
  const router = useRouter();
  const [status, notify] = useState("");
  const [job, setJob] = useState<AbortController>();
  const [sample, showSample] = useState<{
    html: string;
    title: string;
    slug: string;
    brief: string;
    copy: Record<string, string>;
    locked: string[];
  }>();
  const [pending, resume] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    try {
      resume(!!sessionStorage.getItem("sf-pending"));
      setValues(JSON.parse(sessionStorage.getItem("sf-start") || "{}") || {});
    } catch {}
  }, []);
  function change(name: string, value: string) {
    const next = { ...values, [name]: value };
    showSample(undefined);
    setValues(next);
    resume(false);
    try {
      sessionStorage.setItem("sf-start", JSON.stringify(next));
    } catch {}
  }
  const bind = (name: string) => ({
    name,
    value: values[name] || "",
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => change(name, e.target.value),
  });
  const goals = [
    "Get enquiries",
    "Book appointments",
    "Show my work",
    "Show products",
    "Share information",
  ];
  async function build(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { description, goal, selected, ...exact } = values;
    if (!description?.trim()) return notify("Tell us what you offer first.");
    const brief = [
      description.trim(),
      exact.brandTitle?.trim() && "Business name: " + exact.brandTitle.trim(),
      goal && "Website goal: " + goal,
      exact.audience && "Customers: " + exact.audience,
      exact.language && "Write the website in " + exact.language,
    ]
      .filter(Boolean)
      .join("\n");
    const controller = new AbortController();
    setJob(controller);
    resume(false);
    try {
      const design = selected
        ? TEMPLATES.find((t) => t.slug === selected)
        : ranked(TEMPLATES, brief)[0];
      if (design) {
        const copy = defaults(design);
        const locked = [
          "brandTitle",
          "headline",
          "primaryCta",
          "contactEmail",
          "whatsapp",
        ].filter((k) => exact[k]?.trim());
        for (const key of locked) copy[key] = exact[key].trim();
        if (!exact.headline?.trim() && exact.brandTitle?.trim())
          copy.headline = exact.brandTitle.trim();
        copy.subtitle = description.trim().slice(0, 210);
        copy.enquiries = goal === "Book appointments" ? "booking" : "off";
        router.prefetch("/templates/" + design.slug);
        showSample({
          slug: design.slug,
          title: design.title,
          html: templateSite(design, copy),
          brief,
          copy,
          locked,
        });
      }
      const draft = await prepareDraft(
        TEMPLATES,
        brief,
        selected || "",
        exact,
        controller.signal,
        notify,
      );
      controller.signal.throwIfAborted();
      const key = crypto.randomUUID();
      sessionStorage.setItem("sf-draft:" + key, JSON.stringify(draft));
      notify("Opening " + draft.slug + "…");
      router.push("/templates/" + draft.slug + "?draft=" + key + "#edit");
    } catch (err) {
      notify(
        controller.signal.aborted
          ? "Cancelled."
          : err instanceof Error
            ? err.message
            : "Please retry.",
      );
      if (controller.signal.aborted) showSample(undefined);
      resume(!!sessionStorage.getItem("sf-pending"));
      setJob(undefined);
    }
  }
  return (
    <section className="st-container" style={{ paddingTop: 48 }}>
      <div className="st-eyebrow">ScrollFlow AI</div>
      <h1 className="st-section-title" style={{ marginBlock: 18 }}>
        Tell us about your business
      </h1>
      <p className="st-lead" style={{ marginBottom: 24 }}>
        Describe what you do. We’ll choose a design and write the words. You can
        edit the text before publishing.
      </p>
      <form className="form-card" onSubmit={build}>
        <fieldset
          disabled={!!job}
          className="template-fields"
          style={{ border: 0, padding: 0, minWidth: 0 }}
        >
          <label>
            Business name (optional)
            <input
              className="field-input"
              {...bind("brandTitle")}
              placeholder="e.g. Maple Bakery"
              maxLength={90}
            />
          </label>
          <label>
            What do you offer?
            <textarea
              {...bind("description")}
              className="field-textarea"
              required
              maxLength={1500}
              placeholder="We make custom birthday cakes and deliver across Bengaluru."
            />
          </label>
          <div role="group" aria-label="Website goal">
            <p style={{ marginBottom: 12 }}>
              What should your website help you do?
            </p>
            <div className="template-tools">
              {goals.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  aria-pressed={values.goal === goal}
                  className={
                    values.goal === goal
                      ? "btn-primary btn-sm"
                      : "btn-secondary btn-sm"
                  }
                  onClick={() =>
                    change("goal", values.goal === goal ? "" : goal)
                  }
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
          <label>
            Customer contact email (optional)
            <input
              {...bind("contactEmail")}
              className="field-input"
              type="email"
              placeholder="hello@example.com"
              maxLength={150}
            />
            <small>
              Use a business address you’re happy to show on your website.
            </small>
          </label>
          <details>
            <summary style={{ cursor: "pointer" }}>
              Design, audience, language and exact wording (optional)
            </summary>
            <label>
              Who are your customers?
              <input
                className="field-input"
                {...bind("audience")}
                maxLength={110}
                placeholder="Families in my neighbourhood"
              />
            </label>
            <label>
              Website language
              <select
                className="field-input"
                style={{ colorScheme: "dark" }}
                {...bind("language")}
              >
                <option value="">Use my language</option>
                {[
                  "English",
                  "Hindi",
                  "Kannada",
                  "Tamil",
                  "Telugu",
                  "Malayalam",
                  "Marathi",
                  "Spanish",
                  "French",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label style={{ display: "grid", marginTop: 14 }}>
              Design
              <select
                {...bind("selected")}
                className="field-input"
                style={{ colorScheme: "dark" }}
              >
                <option value="">Choose the best fit for me</option>
                {TEMPLATES.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <div
              style={{
                display: "grid",
                gap: 12,
                marginTop: 14,
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(min(100%,240px),1fr))",
              }}
            >
              {Object.entries({
                headline: "Headline",
                primaryCta: "Button text",
              }).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    className="field-input"
                    type="text"
                    {...bind(key)}
                    maxLength={150}
                  />
                </label>
              ))}
            </div>
          </details>
          <button className="btn-primary" style={{ justifySelf: "start" }}>
            {job
              ? "Creating your preview…"
              : pending
                ? "Resume my preview →"
                : "Create my preview →"}
          </button>
        </fieldset>
        <div role="status" style={{ marginTop: 14 }}>
          {status ||
            "Your preview stays private. Sign in when you’re ready to save or publish."}
        </div>
        {sample && (
          <aside style={{ marginBlock: 18 }}>
            <strong>
              {sample.title} · {job ? "Design preview" : "Starter design"}
            </strong>
            <p style={{ marginBlock: 10 }}>
              {job
                ? "Scroll to try this design while AI writes your site. Your final layout may change after mobile checks."
                : "You can retry or edit this design yourself."}{" "}
              Some text is still sample copy.
            </p>
            <iframe
              sandbox="allow-scripts"
              title="Starter design preview"
              srcDoc={sample.html}
              style={{
                display: "block",
                width: "100%",
                height: "min(56vh,490px)",
                border: "1px solid #ffffff26",
                borderRadius: 16,
              }}
            />
            {!job && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  const key = crypto.randomUUID();
                  const { slug, brief, locked, copy, title } = sample;
                  sessionStorage.setItem(
                    "sf-draft:" + key,
                    JSON.stringify({
                      slug,
                      brief,
                      locked,
                      copy,
                      choices: [{ slug, copy, title }],
                      checked: 0,
                    }),
                  );
                  router.push("/templates/" + slug + "?draft=" + key + "#edit");
                }}
              >
                Edit starter design
              </button>
            )}
          </aside>
        )}
        {!job && Object.keys(values).length > 0 && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setValues({});
              showSample(undefined);
              resume(false);
              sessionStorage.removeItem("sf-pending");
              notify("");
              try {
                sessionStorage.removeItem("sf-start");
              } catch {}
            }}
          >
            Start over
          </button>
        )}
        {job && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => job.abort()}
          >
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}
