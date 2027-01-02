const fs = require("fs"),
  ts = require("typescript"),
  assert = require("assert"),
  { chromium } = require("playwright-core");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: { module: 1, target: 9, esModuleInterop: true },
    }).outputText,
    f,
  );
const { templateSite } = require("../src/lib/templateSite.ts"),
  rows = Object.keys(require("../src/lib/sceneTracks.json"))
    .filter((slug) => slug !== "sprig")
    .map((slug) => ({ slug, title: slug })),
  vendor = fs.readFileSync("public/vendor/three-160.min.js", "utf8");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  let failures = 0;
  try {
    for (const [width, height, reducedMotion] of [
      [390, 844, "reduce"],
      [1280, 720, "no-preference"],
    ]) {
      const p = await b.newPage({ viewport: { width, height }, reducedMotion });
      p.setDefaultTimeout(35000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      for (let [i, row] of rows.entries()) {
        if(process.argv.length>2&&!process.argv.slice(2).includes(row.slug))continue;
        errors.length = 0;
        try {
          const html = templateSite(
            {
              ...row,
              featuredRank: i + 1,
              category: "3D Website",
              description: "Preview",
            },
            {
              brandTitle: "Northshore Creative Laboratory",
              headline: "Experience the extraordinary things we make together",
            },
          ).replace(
            /<script crossorigin[^>]+><\/script>/,
            () => "<script>" + vendor + "</script>",
          );
          await p.goto("about:blank");
          await p.setContent(html);
          await p.waitForSelector("figure.ready");
          assert.equal(await p.locator("video").count(), 0);
          assert.equal(
            await p.locator("header b").textContent(),
            "Northshore Creative Laboratory",
          );
          if (await p.locator("body[data-subject]").count())
            assert.equal(
              await p.locator("figure").getAttribute("data-material"),
              "ready",
            );
          for (let n = 1; n <= 4; n++) {
            if (n !== 1) {
              if (reducedMotion === "reduce")
                await p.locator('[aria-label="Next scene"]').click();
              else
                await p.evaluate((n) => {
                  const m = document.querySelector("main"),
                    t = m.parentElement;
                  const cuts = [
                    0,
                    ...JSON.parse(document.body.dataset.reference).cuts,
                    1,
                  ];
                  scrollTo({
                    top:
                      t.offsetTop +
                      (cuts[n - 1] + cuts[n]) *
                        0.5 *
                        (t.offsetHeight - m.offsetHeight),
                    behavior: "instant",
                  });
                }, n);
            }
            await p.waitForFunction(
              (n) => document.querySelector(".scene-nav input").value == n,
              n,
            );
            const issues = await p.evaluate(() => {
              let a = document.querySelector("article .current"),
                h = a.querySelector("h1,h2");
              return [
                document.documentElement.scrollWidth - innerWidth,
                h.scrollWidth - h.clientWidth,
                document.querySelector("header").scrollWidth - innerWidth,
              ];
            });
            assert(
              issues.every((x) => x <= 2),
              n + " overflow " + issues,
            );
          }
          // Exercise cuts between the calibration frames in both directions.
          const cues = {
            "last-train": [[.818,"machine"],[.968,"station"],[.824,"machine"]],
            holler: [[.195,"crisp"],[.423,"fry"],[.87,"box"],[.983,"end"],[.86,"box"]],
            dyenn: [[.26,"heat"],[.51,"open"],[.854,"tea"],[.24,"heat"]],
            synapse: [[.032,"console"],[.129,"carousel"],[.348,"flash"],[.672,"prism"],[.879,"carousel"],[.035,"console"]],
            vesper: [[.025,"cork"],[.352,"line"],[.42,"meal"],[.485,"list"],[.57,"night"],[.656,"meal"],[.025,"cork"]],
            rotunda: [[.073,"entry"],[.29,null],[.09,"entry"]]
          }[row.slug];
          if (cues && reducedMotion === "no-preference") {
            for (const [q, cue] of cues) {
              await p.evaluate((q) => {
                const m=document.querySelector("main"), t=m.parentElement;
                scrollTo({top:t.offsetTop+q*(t.offsetHeight-m.offsetHeight),behavior:"instant"});
              }, q);
              await p.waitForFunction(([q,cue]) => {
                const m=document.querySelector("main");
                return Math.abs(Number(m.querySelector("figure").dataset.progress)-q)<.005 &&
                  (cue ? m.hasAttribute("data-"+cue) : !m.hasAttribute("data-entry"));
              }, [q,cue]);
              assert.equal(await p.locator("main video").count(),0);
            }
          }
          const chapter = p.locator("header .chapter-links button").first();
          if (width > 760 && await chapter.isVisible()) {
            assert(await chapter.evaluate(el => {
              const rect = el.getBoundingClientRect();
              return rect.width > 5 && document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2) === el;
            }), "Chapter covered");
            if(row.slug==="dyenn" || row.slug==="ora"){
              await chapter.click();
              await p.waitForFunction(()=>document.querySelector(".chapter-links button").getAttribute("aria-current")==="step");
            }
          }
          if (row.slug === "holler") {
            const keys = p.locator(".pack-choice");
            assert.equal(await keys.count(), 8);
            for(let i=0;i<8;i++){
              await keys.nth(i).press("Enter");
              assert.equal(await p.locator(".bundle output").nth(i>>1).textContent(),String(i%2));
            }
          }
          if (row.slug === "aglow") {
            const range=p.locator(".lighting input").first();
            for(const key of ["Home","End"]){
              await range.press(key);
              await p.waitForFunction(v => document.querySelector("main").style.getPropertyValue("--glow")===v,key==="Home"?"0":"1");
            }
          }
          if (row.slug === "windrose") {
            const choices = p.locator(".bike-choice");
            assert.equal(await choices.count(), 4);
            for (let n = 0; n < 4; n++) {
              if (n % 2) await choices.nth(n).press("Enter");
              else await choices.nth(n).click();
              assert.equal(
                await choices.nth(n).getAttribute("aria-pressed"),
                "true",
              );
              assert.equal(
                await p.locator(".bike-choice[aria-pressed=true]").count(),
                1,
              );
            }
          }
          await p.locator(".scene-nav input").press("Home");
          await p.waitForFunction(
            () => document.querySelector(".scene-nav input").value === "1",
          );
          if (reducedMotion === "reduce") {
            const point = await p.evaluate(() => {
              const main = document.querySelector("main"),
                r = main.getBoundingClientRect();
              for (
                let y = Math.max(0, r.top) + 12;
                y < Math.min(innerHeight, r.bottom);
                y += 24
              ) {
                const el = document.elementFromPoint(innerWidth * 0.8, y);
                if (
                  main.contains(el) &&
                  !el.closest("button,input,a,article,select,textarea")
                )
                  return y;
              }
              return null;
            });
            assert(point !== null, "Missing gesture target");
            await p.mouse.move(width * 0.8, point);
            await p.mouse.down();
            await p.mouse.move(width * 0.2, point, { steps: 3 });
            await p.mouse.up();
            await p.waitForFunction(
              () => document.querySelector(".scene-nav input").value === "2",
            );
          }
          assert.deepEqual(errors, []);
          console.log("PASS", width, row.slug);
        } catch (e) {
          failures++;
          console.log("FAIL", width, row.slug, e.message.slice(0, 110));
        }
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
  assert.equal(failures, 0);
})();
