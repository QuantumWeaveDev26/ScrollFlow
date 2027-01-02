# Local template correction

Run `npm run correct:templates` from the repository root. This is an offline maintenance command. It does not deploy or call a paid image service.

## Inputs

Use the project Node dependencies, Chrome, Python 3 with NumPy and Pillow, and the local reference pack. The pack is intentionally outside Git. Place the 320 × 180 reference PNGs in `data/lighting/<slug>-<index>-ref.png` for each slug in `src/lib/sceneLighting.json` and indices 0 through 12. The original local recording and poster samples can also be prepared using `node scripts/capture-lighting.cjs base` after a build when the original source pack is present. Do not run another build or edit the calibration files during a correction run.

## What happens

1. Build the app and capture the current editable scenes in Chrome at 13 normalized scroll positions. The capture harness sets the scene clock and uses the local Three.js runtime.
2. Estimate bounded changes to the nine light sources, horizontal and vertical framing, zoom and exposure. Sprig has its own camera and only receives lighting adjustments.
3. Build the proposed release and capture it again. Reject changes per position if the colour and edge score fails to improve by at least 0.005 or the 320 × 180 mean absolute RGB difference increases.
4. Rebuild the accepted configuration and check the actual output. Retry a failed capture separately. Restore the original calibration files on a build, capture or verification exception. If interrupted by a hard process termination, inspect the Git diff before restarting.
5. Review `data/lighting/verified.html` and `verified.json`. The HTML uses adjacent PNGs. Commit only the reviewed calibration changes.

The colour and edge measure combines mean absolute RGB error at 80 × 45 with 0.3 times the error in horizontal edge strength. Lower is better. The 0.02 stability tolerance is for repeat captures of unchanged poses. Scores are calibration measurements, not percentages or proof of a match on unseen frames.

This process keeps live geometry and editable content. It cannot recover occluded surfaces, infer exact transitions between samples, measure touch behavior, or establish motion from static references. Run the browser interaction tests independently.

## Model correction

Run `npm run correct:subjects` with the same reference pack after the camera and lighting pass. This builds and captures the current release, renders four bounded alternatives per stop, then finds a low-error sequence with a penalty for abrupt changes. Each profile stores fractional width, height and depth adjustments, yaw in radians and a texture intensity adjustment. Mapped materials receive a corresponding diffuse, emission and bump adjustment when available. These are corrections to existing meshes and maps. They cannot replace missing geometry or source artwork.

The chosen profiles are interpolated during scrolling and restored after each render. A second build and capture checks the saved profiles against the original release. Inspect `data/lighting/subjectFinal.html` alongside its PNGs. Failed verification restores `src/lib/subjectTracks.json`. Static references cannot validate motion. Run `python -B scripts/test_subjects.py` for the path selection tests.

## Material response

After a build, the following local example estimates linear RGB multipliers for two scenes from the same original reference pack.

```sh
node scripts/capture-lighting.cjs materialBase windrose envoi
node scripts/capture-lighting.cjs materialProbe windrose envoi
python -B scripts/fit_materials.py materialBase windrose envoi
python -B scripts/test_materials.py
```

The second render attenuates material colors and emission to 64% in linear space. The fitter uses the observed pixel response to estimate 13 RGB keys per scene. It limits each multiplier to 0.76?1.24 and penalizes abrupt changes and unnecessary deviations from white. It writes suggestions to `data/material-candidates.json`. Merge only the named keys under test into `src/lib/materialBalance.json`, rebuild, and compare actual captures against the previous build. An estimate can be wrong when shading clips or surfaces move. Retain neutral keys where the estimate makes the result worse.

The controller interpolates these keys on scroll and restores the original colors after drawing. The correction leaves HTML text, background CSS and the source artwork intact. The selected color keys depend on the geometry and lighting used during the fit.
