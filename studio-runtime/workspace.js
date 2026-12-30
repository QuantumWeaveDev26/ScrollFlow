const editor = document.querySelector("#editor");
const fields = [...editor.querySelectorAll("input")];
const search = document.querySelector("#search");
const filter = document.querySelector("#filter");
const list = document.querySelector("#list");
const notice = document.querySelector("#notice");
const key =
  "records:" +
  location.pathname +
  ":" +
  document.title +
  ":" +
  fields.map((f) => f.name).join("|");
let data = JSON.parse(localStorage.getItem(key) || "[]");
let editing = null;
function commit(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    data = next;
    draw();
    notice.textContent = "Saved on this device.";
    return true;
  } catch {
    notice.textContent = "Storage unavailable. Download your records.";
    return false;
  }
}
function clearEditor() {
  editor.reset();
  editing = null;
  editor.querySelector("button").textContent = "Add record";
}
function draw() {
  list.replaceChildren();
  const matches = data.filter(
    (row) =>
      (filter.value === "all" || row.status === filter.value) &&
      row.values.join(" ").toLowerCase().includes(search.value.toLowerCase()),
  );
  document.querySelector("#summary").textContent =
    matches.length +
    " shown · " +
    data.length +
    " total · " +
    data.filter((row) => row.status === "Done").length +
    " done";
  for (const row of matches) {
    const card = document.createElement("article");
    const title = document.createElement("h2");
    title.textContent = row.values[0];
    card.append(title);
    row.values.slice(1).forEach((v, i) => {
      const line = document.createElement("p");
      line.textContent = fields[i + 1].name + " · " + v;
      card.append(line);
    });
    const status = document.createElement("strong");
    status.textContent = row.status;
    const actions = document.createElement("div");
    actions.className = "row";
    function button(label, fn) {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = fn;
      actions.append(b);
    }
    button("Edit", () => {
      editing = row.id;
      fields.forEach((el, i) => (el.value = row.values[i]));
      editor.querySelector("button").textContent = "Save changes";
      fields[0].focus();
    });
    button(row.status === "Done" ? "Reopen" : "Complete", () =>
      commit(
        data.map((r) =>
          r.id === row.id
            ? { ...r, status: r.status === "Done" ? "Open" : "Done" }
            : r,
        ),
      ),
    );
    button("Delete", () => {
      if (
        confirm("Delete this record?") &&
        commit(data.filter((r) => r.id !== row.id)) &&
        editing === row.id
      )
        clearEditor();
    });
    card.append(status, actions);
    list.append(card);
  }
}
editor.onsubmit = (event) => {
  event.preventDefault();
  const values = fields.map((f) => f.value.trim());
  if (values.some((v) => !v)) {
    notice.textContent = "Fill every field.";
    return;
  }
  const next = editing
    ? data.map((row) => (row.id === editing ? { ...row, values } : row))
    : [{ id: crypto.randomUUID(), values, status: "Open" }, ...data];
  if (commit(next)) clearEditor();
};
document.querySelector("#cancel").onclick = clearEditor;
search.oninput = filter.onchange = draw;
document.querySelector("#export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          data.map((row) => ({ fields: fields.map((el) => el.name), ...row })),
          null,
          2,
        ),
      ],
      { type: "application/json" },
    ),
  );
  a.download = "records.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
draw();
