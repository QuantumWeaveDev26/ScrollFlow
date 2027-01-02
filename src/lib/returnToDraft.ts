// Only resume drafts from this tab. Never navigate to a supplied URL.
export function afterLogin() {
  const id = new URLSearchParams(location.search).get("resume");
  if (id && /^[a-f0-9-]{36}$/.test(id)) {
    try {
      const { slug, step } = JSON.parse(
        sessionStorage.getItem("sf-draft:" + id) || "{}",
      );
      if (typeof slug === "string" && /^[a-z0-9-]+$/.test(slug))
        return (
          "/templates/" +
          slug +
          "?draft=" +
          id +
          (step === "build" ? "#publish-step" : "#edit")
        );
    } catch {}
  }
  return "/account";
}
