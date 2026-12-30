// Compare rendered alternatives using the actual heading, media and navigation geometry.
export async function redesign(page, url, requested, force) {
  const modes = ["editorial", "grid", "center", "orbit"];
  const scores = [];
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(url + "/index.html");
    const metrics = await page.evaluate((layouts) => {
      return layouts.map((layout) => {
        document.body.className = layout;
        const box = (sel) =>
          document.querySelector(sel).getBoundingClientRect();
        const title = box("h1"),
          media = box("video"),
          cta = box(".hero a"),
          nav = box("nav");
        const overflow = Math.max(
          0,
          document.documentElement.scrollWidth - innerWidth,
        );
        const overlap =
          Math.max(
            0,
            Math.min(title.right, media.right) -
              Math.max(title.left, media.left),
          ) *
          Math.max(
            0,
            Math.min(title.bottom, media.bottom) -
              Math.max(title.top, media.top),
          );
        const visible =
          Math.max(0, Math.min(media.bottom, innerHeight) - media.top) /
          media.height;
        const scale =
          title.height /
          parseFloat(getComputedStyle(document.querySelector("h1")).lineHeight);
        const penalty =
          overflow * 10 +
          Math.min(100, overlap / 100) +
          Math.max(0, cta.bottom - innerHeight + 36) / 8 +
          Math.max(0, scale - 4) * 12 +
          Math.max(0, nav.height - 65) / 5 +
          (1 - visible) * 16;
        return {
          layout,
          score: Math.round(100 - penalty),
          lines: Math.round(scale),
          visible: Math.round(visible * 100),
          overflow,
        };
      });
    }, modes);
    scores.push({ width, metrics });
  }
  const ranking = modes
    .map((layout, i) => ({
      layout,
      score:
        scores.reduce((sum, s) => sum + s.metrics[i].score, 0) +
        (layout === requested ? (force ? -1000 : 7) : 0),
    }))
    .sort((a, b) => b.score - a.score);
  const selected = ranking[0].layout;
  const compact = scores.some(
    (s) => s.metrics.find((m) => m.layout === selected).lines > 4,
  );
  return { requested, selected, compact, scores };
}
