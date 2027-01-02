# Local template calibration

Run `npm run calibrate:templates` from the project root with Chrome installed.
The command builds the site, evaluates the templates, writes sceneCorrections.json,
and rebuilds so future template exports include the selected settings.
It does not upload pages or run during each customer edit.

The local reference pack is intentionally outside Git. It needs data/scenes.json
with one row per tracked slug. For a recording, set video to its identifier and
provide data/sceneSamples/{slug}-{0..12}.jpg at equal timeline intervals.
For an animated WebP, set poster to a base64 data URL and omit video.
The fitter reads samples locally. It does not embed the recordings.

For one scene, run `node scripts/calibrate-scenes.cjs envoi` after building.
This updates only its local report. With a complete matching set of reports,
run `node scripts/publish-calibration.cjs` and rebuild. The publish script writes
local files only. Regenerate all reports if the shared renderer changes.

## Reading the results

Each local data/calibration/{slug}.json holds 13 poses. For each pose the fitter
freezes animation, disables CSS transitions, removes previous calibration,
renders the baseline, and searches bounded horizontal, vertical and zoom offsets.
It estimates a two-stop tint from uncovered background pixels. Combined, camera
only and tint only candidates are tried in that order until one lowers the loss
by more than 0.15. A second pass tries subject exposure and a robust gradient
fit using median channel residuals. Each refinement needs to improve the current
score by more than 0.18 in an independent browser render at the same pose.
The original setting stays in place when no candidate improves the score.

Loss is mean absolute RGB error plus 0.3 times the difference in horizontal
edge magnitude, sampled at 80 by 45 pixels on a desktop composition.
The summary is a training measurement. It cannot establish identity, accurate
motion between samples, control behavior, text legibility or correct geometry.
Review the actual playback before release. Mobile composition is excluded from
the correction and keeps its own responsive framing.

## Matching reflected light across the scene

Use Chrome, Python with Pillow and NumPy, and the local reference pack above.
Sprig also needs data/frame4.jpg through data/frame52.jpg at four-frame intervals.
Use the same browser, machine and display settings throughout a comparison.
These scripts write local data and generated source. Keep the baseline captures
and commit or back up existing light keys before starting a new fit.

1. Build the baseline release. Run `node scripts/capture-lighting.cjs base` to
   capture 13 positions per scene. This overwrites previous baseline captures.
2. Run `python scripts/fit_lighting.py` to fit four broad radial lights per pose.
   It estimates robust RGB residuals at bounded opacities. No reference image
   or recording is added to the exported HTML.
3. Build the candidate, run `node scripts/capture-lighting.cjs trial` and
   `python scripts/review_lighting.py trial`. This removes weak or regressing
   lighting keys. Review camera and material changes separately.
4. Rebuild, run `node scripts/capture-lighting.cjs final` and
   `python scripts/review_lighting.py final`. Open data/lighting/final.html
   to inspect reference, previous release and candidate together.
   The 80 by 45 mean absolute RGB error includes a horizontal edge penalty.
   The captures are training poses. They cannot verify motion between samples,
   brand accuracy, controls, or a pixel-perfect match.
5. Run `node scripts/capture-lighting.cjs preview` to regenerate thumbnails.
   Each capture command accepts optional slug arguments after the mode.
   Set SCROLLFLOW_TEST_URL to the deployed origin and run
   `node scripts/check-scenes.cjs` to test actual iframe rendering and scrolling.
