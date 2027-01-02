"""Select smoothly varying model profiles using actual local WebGL captures."""
import json
import sys
from pathlib import Path

from auto_correct import metric, render, rows, run

TRACKS = Path("src/lib/subjectTracks.json")
TRIALS = json.loads(Path("scripts/shapeTrials.json").read_text())
ZERO = [0] * 5


def transition(a, b):
    # Penalize large changes and avoid reversing the yaw or tint in one stop.
    return .018 * sum(((x-y)/limit)**2 for x, y, limit in
                      zip(a, b, [.09, .07, .14, .11, .24]))


def select(slug, existing, baseline):
    paths = [(0, [])]
    for j, current in enumerate(existing):
        old, rgb = metric(slug, j, baseline)
        candidates = [(current, 0)]
        for stage, params in TRIALS.items():
            score, raw = metric(slug, j, stage)
            if score < old - .01 and raw <= rgb:
                candidates.append((params, float(score - old)))
        paths = [
            min((cost + delta + (transition(path[-1], params) if path else 0),
                 path + [params]) for cost, path in paths)
            for params, delta in candidates
        ]
    return min(paths)[1]


def main():
    original = TRACKS.read_bytes()
    previous = json.loads(original)
    baseline = sys.argv[1] if len(sys.argv) > 1 else "subjectBase"
    if len(sys.argv) == 1:
        render(baseline)
        run("node", "scripts/capture-lighting.cjs", "shapeTrial")
    old = {s: previous.get(s, [ZERO]*13) for s in rows}
    proposed = {s: select(s, old[s], baseline) for s in rows}
    try:
        for _ in range(3):
            changed = sum(a != b for s in rows for a, b in zip(proposed[s], old[s]))
            print("Changed stops", changed, flush=True)
            active = {s: poses for s, poses in proposed.items() if any(map(any, poses))}
            TRACKS.write_text(json.dumps(active, separators=(",", ":")) + "\n")
            render("subjectFinal")
            metric.cache_clear()
            rejected = 0
            for slug in rows:
                for j, params in enumerate(proposed[slug]):
                    before, rgb = metric(slug, j, baseline)
                    after, raw = metric(slug, j, "subjectFinal")
                    if params != old[slug][j]:
                        if after >= before - .005 or raw > rgb:
                            proposed[slug][j] = old[slug][j]
                            rejected += 1
                    elif after > before + .02 or raw > rgb + .02:
                        raise RuntimeError(f"Unstable capture {slug} {j}")
            print("Rejected", rejected, flush=True)
            if not rejected:
                run(sys.executable, "-B", "scripts/review_lighting.py", "subjectFinal", baseline)
                return
        raise RuntimeError("Unstable verification")
    except BaseException:
        TRACKS.write_bytes(original)
        raise


if __name__ == "__main__":
    main()
