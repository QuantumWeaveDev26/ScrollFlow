import { useState } from "react";
type Source = { fields: [string, string][]; chunks: string[] };
export function SourceEditor({ slug }: { slug: string }) {
  const [source, setSource] = useState<Source>();
  const [values, setValues] = useState<string[]>([]);
  const [preview, show] = useState("");
  const [error, fail] = useState("");
  function render(s: Source, v: string[]) {
    return s.chunks
      .map(
        (chunk, i) =>
          chunk +
          (v[i] ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;"),
      )
      .join("");
  }
  async function open() {
    try {
      const r = await fetch("/originals/" + slug + ".json");
      if (!r.ok) throw Error();
      const s: Source = await r.json();
      const v = s.fields.map((f) => f[1]);
      setSource(s);
      setValues(v);
      show(render(s, v));
    } catch {
      fail("Could not open this source. Please try again.");
    }
  }
  if (!source)
    return (
      <div>
        <button className="btn-secondary" onClick={open}>
          Edit original MotionSites design ↗
        </button>
        {error}
      </div>
    );
  function download() {
    if (!source) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([render(source, values)], { type: "text/html" }),
    );
    a.download = slug + "-original.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  return (
    <section style={{ paddingBlock: 24 }}>
      <div className="template-tools">
        <button
          className="btn-primary"
          onClick={() => show(render(source, values))}
        >
          Update original preview
        </button>
        <button className="btn-secondary" onClick={download}>
          Download original HTML
        </button>
        <button onClick={() => setSource(undefined)}>Close original</button>
      </div>
      <p className="st-lead">
        Edit static text in the original design. Script-generated labels and
        lettering inside images are fixed. The HTML uses external assets and
        requires internet access.
      </p>
      <div className="template-workspace">
        <div
          className="template-fields"
          style={{ maxHeight: 600, overflowY: "auto", padding: 12 }}
        >
          {source.fields.map(([tag], i) => (
            <label key={i}>
              {tag === "h1" ? "Headline" : tag} · {i + 1}
              <textarea
                className="field-textarea"
                value={values[i]}
                onChange={(e) =>
                  setValues(
                    values.map((v, j) => (j === i ? e.target.value : v)),
                  )
                }
              />
            </label>
          ))}
        </div>
        <iframe
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          title="Original template preview"
          style={{ width: "100%", height: 620, border: 0 }}
          srcDoc={preview}
        />
      </div>
    </section>
  );
}
